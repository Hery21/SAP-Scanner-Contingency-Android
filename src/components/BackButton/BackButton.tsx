import { useFocusEffect, useRouter } from 'expo-router'
import { useCallback } from 'react'
import { BackHandler, Pressable } from 'react-native'
import { useI18n } from '../../i18n/useI18n'
import { useAppTheme } from '../../theme/useAppTheme'
import { Icon } from '../Icon/Icon'

// The arrow at the left of a header. It always goes to the screen above (href), not to the page that came before, and the Android back
// button does the same while the screen is in front.
export function BackButton({ href }: { href: string }) {
  const { theme } = useAppTheme()
  const { messages } = useI18n()
  const router = useRouter()
  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        router.replace(href as never)
        return true
      })
      return () => subscription.remove()
    }, [href, router]),
  )
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={messages.form.back}
      onPress={() => router.replace(href as never)}
      testID="back-button"
      style={{
        minWidth: theme.layout.touchTargetMinimum,
        minHeight: theme.layout.touchTargetMinimum,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon name="back" color={theme.colors.text} />
    </Pressable>
  )
}
