import { useFocusEffect, useRouter } from 'expo-router'
import { useCallback } from 'react'
import { BackHandler, Pressable } from 'react-native'
import { useI18n } from '../../i18n/useI18n'
import { useAppTheme } from '../../theme/useAppTheme'
import { Icon } from '../Icon/Icon'

// The arrow at the left of a header. It always goes to the screen above (href), not to the page that came before, and the Android back
// button does the same while the screen is in front.
// filled: the square navy button with a white arrow, under the user header.
export function BackButton({ href, filled = false }: { href: string; filled?: boolean }) {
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
        minWidth: filled ? theme.layout.headerButton : theme.layout.touchTargetMinimum,
        minHeight: filled ? theme.layout.headerButton : theme.layout.touchTargetMinimum,
        alignItems: 'center',
        justifyContent: 'center',
        ...(filled && {
          borderRadius: theme.radius.button,
          backgroundColor: theme.colors.navy,
        }),
      }}
    >
      <Icon
        name="back"
        size={filled ? theme.layout.iconXLarge : undefined}
        color={filled ? theme.colors.onNavy : theme.colors.text}
      />
    </Pressable>
  )
}
