import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { type PropsWithChildren } from 'react'
import { StyleSheet, View } from 'react-native'

import { ThemeProvider } from '../../theme/ThemeProvider'
import { useAppTheme } from '../../theme/useAppTheme'

// This must run at module scope, before React renders, or the native splash may auto-hide first.
void SplashScreen.preventAutoHideAsync().catch(() => undefined)

const fonts = {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
}

function ThemedRoot({ children }: PropsWithChildren) {
  const { theme } = useAppTheme()

  function releaseSplash() {
    void SplashScreen.hideAsync()
  }

  return (
    <View
      onLayout={releaseSplash}
      style={[styles.root, { backgroundColor: theme.colors.background }]}
      testID="app-root"
    >
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      {children}
    </View>
  )
}

export function AppBootstrap({ children }: PropsWithChildren) {
  const [fontsLoaded, fontError] = useFonts(fonts)

  if (!fontsLoaded && !fontError) return null

  return (
    <ThemeProvider>
      <ThemedRoot>{children}</ThemedRoot>
    </ThemeProvider>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
})
