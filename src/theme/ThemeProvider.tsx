import { createContext, type PropsWithChildren, useState } from 'react'
import { useColorScheme } from 'react-native'

import { darkTheme, lightTheme, type AppTheme } from './theme'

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
  const [preference, setPreference] = useState<ThemePreference>('system')
  const systemIsDark = systemScheme === 'dark'
  const dark = preference === 'system' ? systemIsDark : preference === 'dark'
  const theme = dark ? darkTheme : lightTheme

  function toggleTheme() {
    setPreference(theme.dark ? 'light' : 'dark')
  }

  return (
    <ThemeContext.Provider value={{ preference, setPreference, theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}
