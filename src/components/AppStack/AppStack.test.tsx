import { fireEvent, render, screen } from '@testing-library/react-native'
import { APP_TITLE, createStackOptions } from '../../navigation/stackOptions'
import { darkTheme, lightTheme } from '../../theme/theme'
import { TOGGLE_THEME, ThemeToggle, Themed } from '../componentTestSupport'
import { AppStack } from './AppStack'

// The navigator is faked: it keeps the props it was given and the screens that it holds.
type Screen = { name: string; options: Record<string, unknown> }
const mockStack: { screenOptions?: unknown; screens: Screen[] } = { screens: [] }
jest.mock('expo-router', () => {
  const Stack = (props: { screenOptions?: unknown; children?: unknown }) => {
    mockStack.screenOptions = props.screenOptions
    mockStack.screens = []
    for (const child of ([] as unknown[]).concat(props.children)) {
      if (child) mockStack.screens.push((child as { props: Screen }).props)
    }
    return null
  }
  Stack.Screen = function MockScreen() {
    return null
  }
  return { Stack }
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
  it('holds the tabs and the sign-in, in that order, and nothing else', () => {
    renderStack()
    expect(mockStack.screens.map((screen) => screen.name)).toEqual(['(tabs)', 'sign-in'])
  })
  it('gives the tabs no header of their own, because each tab has one, and keeps the title of the app for the system', () => {
    renderStack()
    const tabs = mockStack.screens.find((screen) => screen.name === '(tabs)')
    expect(tabs?.options.headerShown).toBe(false)
    expect(tabs?.options.title).toBe(APP_TITLE)
  })
  it('presents the sign-in as a modal, with the navy header, the back arrow and the language toggle', () => {
    renderStack()
    const signIn = mockStack.screens.find((screen) => screen.name === 'sign-in')
    expect(signIn?.options.presentation).toBe('modal')
    expect(typeof signIn?.options.headerLeft).toBe('function')
    expect(typeof signIn?.options.headerRight).toBe('function')
    expect((signIn?.options.headerStyle as { backgroundColor: string }).backgroundColor).toBe(
      lightTheme.colors.brand,
    )
  })
  it('gives every screen the colours of the theme, in light and in dark', () => {
    renderStack()
    expect(mockStack.screenOptions).toEqual(createStackOptions(lightTheme))
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(mockStack.screenOptions).toEqual(createStackOptions(darkTheme))
  })
})
