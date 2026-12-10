import { fireEvent, render, screen } from '@testing-library/react-native'
import { Text } from 'react-native'

import { AppBootstrap } from './AppBootstrap'

jest.mock('@expo-google-fonts/inter/400Regular', () => ({ Inter_400Regular: 'Inter_400Regular' }))
jest.mock('@expo-google-fonts/inter/500Medium', () => ({ Inter_500Medium: 'Inter_500Medium' }))
jest.mock('@expo-google-fonts/inter/600SemiBold', () => ({
  Inter_600SemiBold: 'Inter_600SemiBold',
}))
jest.mock('@expo-google-fonts/inter/700Bold', () => ({ Inter_700Bold: 'Inter_700Bold' }))
jest.mock('@expo-google-fonts/inter/useFonts', () => ({ useFonts: jest.fn() }))

jest.mock('expo-splash-screen', () => ({
  preventAutoHideAsync: jest.fn(() => Promise.resolve(true)),
  hideAsync: jest.fn(() => Promise.resolve()),
}))

jest.mock('expo-status-bar', () => ({
  StatusBar: jest.fn(() => null),
}))

const mockUseFonts = jest.requireMock('@expo-google-fonts/inter/useFonts').useFonts as jest.Mock
const mockSplashScreen = jest.requireMock('expo-splash-screen') as {
  preventAutoHideAsync: jest.Mock
  hideAsync: jest.Mock
}
const mockStatusBar = jest.requireMock('expo-status-bar').StatusBar as jest.Mock

describe('AppBootstrap', () => {
  beforeEach(() => {
    mockUseFonts.mockReset()
    mockUseFonts.mockReturnValue([false, null])
    mockSplashScreen.hideAsync.mockClear()
    mockStatusBar.mockClear()
  })

  it('holds the splash before the app renders', () => {
    expect(mockSplashScreen.preventAutoHideAsync).toHaveBeenCalledTimes(1)
  })

  it('renders nothing and keeps the splash while fonts are pending', () => {
    const view = render(
      <AppBootstrap>
        <Text>Ready</Text>
      </AppBootstrap>,
    )

    expect(view.toJSON()).toBeNull()
    expect(mockSplashScreen.hideAsync).not.toHaveBeenCalled()
  })

  it('passes all four static Inter faces to useFonts', () => {
    render(
      <AppBootstrap>
        <Text>Ready</Text>
      </AppBootstrap>,
    )

    expect(mockUseFonts).toHaveBeenCalledWith({
      Inter_400Regular: 'Inter_400Regular',
      Inter_500Medium: 'Inter_500Medium',
      Inter_600SemiBold: 'Inter_600SemiBold',
      Inter_700Bold: 'Inter_700Bold',
    })
  })

  it('renders the app when fonts are loaded and hides the splash after layout', () => {
    mockUseFonts.mockReturnValue([true, null])
    render(
      <AppBootstrap>
        <Text>Ready</Text>
      </AppBootstrap>,
    )

    expect(screen.getByText('Ready')).toBeTruthy()
    expect(mockSplashScreen.hideAsync).not.toHaveBeenCalled()

    fireEvent(screen.getByTestId('app-root'), 'layout')
    expect(mockSplashScreen.hideAsync).toHaveBeenCalledTimes(1)
  })

  it('still renders and releases the splash when font loading fails', () => {
    mockUseFonts.mockReturnValue([false, new Error('font failed')])
    render(
      <AppBootstrap>
        <Text>Ready after error</Text>
      </AppBootstrap>,
    )

    expect(screen.getByText('Ready after error')).toBeTruthy()
    fireEvent(screen.getByTestId('app-root'), 'layout')
    expect(mockSplashScreen.hideAsync).toHaveBeenCalledTimes(1)
  })

  it('draws the status bar with dark icons on the light header of the light theme', () => {
    mockUseFonts.mockReturnValue([true, null])
    render(
      <AppBootstrap>
        <Text>Ready</Text>
      </AppBootstrap>,
    )

    expect(mockStatusBar.mock.calls.at(-1)?.[0]).toEqual(expect.objectContaining({ style: 'dark' }))
  })
})
