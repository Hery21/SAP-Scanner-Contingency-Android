import { fireEvent, render, screen } from '@testing-library/react-native'
import { Text, TouchableOpacity, View } from 'react-native'

import { ThemeProvider, type ThemePreference } from './ThemeProvider'
import { useAppTheme } from './useAppTheme'

let mockDeviceScheme: 'light' | 'dark' | null | undefined | 'unspecified' = 'light'

jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({
  __esModule: true,
  default: () => mockDeviceScheme,
}))

function Consumer() {
  const { preference, setPreference, theme, toggleTheme } = useAppTheme()

  const choose = (value: ThemePreference) => () => setPreference(value)

  return (
    <View>
      <Text testID="mode">{theme.dark ? 'dark' : 'light'}</Text>
      <Text testID="preference">{preference}</Text>
      <TouchableOpacity accessibilityRole="button" onPress={choose('system')}>
        <Text>System</Text>
      </TouchableOpacity>
      <TouchableOpacity accessibilityRole="button" onPress={choose('light')}>
        <Text>Light</Text>
      </TouchableOpacity>
      <TouchableOpacity accessibilityRole="button" onPress={choose('dark')}>
        <Text>Dark</Text>
      </TouchableOpacity>
      <TouchableOpacity accessibilityRole="button" onPress={toggleTheme}>
        <Text>Toggle</Text>
      </TouchableOpacity>
    </View>
  )
}

function renderProvider() {
  return render(
    <ThemeProvider>
      <Consumer />
    </ThemeProvider>,
  )
}

beforeEach(() => {
  mockDeviceScheme = 'light'
})

const chooseSystem = () => fireEvent.press(screen.getByRole('button', { name: 'System' }))

describe('ThemeProvider', () => {
  it('starts in the light theme, even when the device is dark', () => {
    mockDeviceScheme = 'dark'
    renderProvider()

    expect(screen.getByTestId('preference')).toHaveTextContent('light')
    expect(screen.getByTestId('mode')).toHaveTextContent('light')
  })

  it.each([
    ['light', 'light'],
    ['dark', 'dark'],
  ] as const)('follows the %s device scheme in system mode', (scheme, expected) => {
    mockDeviceScheme = scheme
    renderProvider()
    chooseSystem()

    expect(screen.getByTestId('preference')).toHaveTextContent('system')
    expect(screen.getByTestId('mode')).toHaveTextContent(expected)
  })

  it.each([null, undefined, 'unspecified'] as const)(
    'falls back to light when the device scheme is %p',
    (scheme) => {
      mockDeviceScheme = scheme
      renderProvider()
      chooseSystem()

      expect(screen.getByTestId('mode')).toHaveTextContent('light')
    },
  )

  it('lets an explicit preference override the device', () => {
    mockDeviceScheme = 'dark'
    renderProvider()

    fireEvent.press(screen.getByRole('button', { name: 'Light' }))
    expect(screen.getByTestId('mode')).toHaveTextContent('light')

    mockDeviceScheme = 'light'
    fireEvent.press(screen.getByRole('button', { name: 'Dark' }))
    expect(screen.getByTestId('mode')).toHaveTextContent('dark')
  })

  it('toggles the theme currently on screen, including from system mode', () => {
    mockDeviceScheme = 'dark'
    renderProvider()
    chooseSystem()

    fireEvent.press(screen.getByRole('button', { name: 'Toggle' }))
    expect(screen.getByTestId('preference')).toHaveTextContent('light')
    expect(screen.getByTestId('mode')).toHaveTextContent('light')
  })

  it('follows a device-scheme change while the preference is system', () => {
    const view = renderProvider()
    chooseSystem()
    expect(screen.getByTestId('mode')).toHaveTextContent('light')

    mockDeviceScheme = 'dark'
    view.rerender(
      <ThemeProvider>
        <Consumer />
      </ThemeProvider>,
    )

    expect(screen.getByTestId('mode')).toHaveTextContent('dark')
  })

  it('throws a useful error outside ThemeProvider', () => {
    expect(() => render(<Consumer />)).toThrow('useAppTheme must be used within ThemeProvider')
  })
})
