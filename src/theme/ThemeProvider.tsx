import { createContext, type PropsWithChildren, useState } from 'react'
import { useColorScheme, useWindowDimensions } from 'react-native'

import {
  SMALL_SCREEN_TEXT_SCALE,
  SMALL_SCREEN_WIDTH,
  darkTheme,
  lightTheme,
  withTextScale,
  type AppTheme,
} from './theme'

export type ThemePreference = 'system' | 'light' | 'dark'

type ThemeContextValue = {
  theme: AppTheme
  preference: ThemePreference
  setPreference: (preference: ThemePreference) => void
  toggleTheme: () => void
}

export const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)

export function ThemeProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme()
  const [preference, setPreference] = useState<ThemePreference>('light')
  const systemIsDark = systemScheme === 'dark'
  const dark = preference === 'system' ? systemIsDark : preference === 'dark'
  const { width } = useWindowDimensions()
  const base = dark ? darkTheme : lightTheme
  const theme = width <= SMALL_SCREEN_WIDTH ? withTextScale(base, SMALL_SCREEN_TEXT_SCALE) : base

  function toggleTheme() {
    setPreference(theme.dark ? 'light' : 'dark')
  }

  return (
    <ThemeContext.Provider value={{ preference, setPreference, theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}
