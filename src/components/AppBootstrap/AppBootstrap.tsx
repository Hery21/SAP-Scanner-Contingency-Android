// One import per weight: the package root pulls all 18 font files into the app.
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular'
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium'
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold'
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold'
import { useFonts } from '@expo-google-fonts/inter/useFonts'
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
