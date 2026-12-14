import { useFocusEffect, useRouter } from 'expo-router'
import { useCallback } from 'react'
import { BackHandler, Pressable } from 'react-native'
import { useI18n } from '../../i18n/useI18n'
import { useAppTheme } from '../../theme/useAppTheme'
import { Icon } from '../Icon/Icon'

// The arrow at the left of a header. It always goes to the screen above (href), not to the page that came before, and the Android back
// button does the same while the screen is in front.
// onNavy: the square white-on-navy button of the Konsep C header.
export function BackButton({ href, onNavy = false }: { href: string; onNavy?: boolean }) {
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
        minWidth: onNavy ? theme.layout.headerButton : theme.layout.touchTargetMinimum,
        minHeight: onNavy ? theme.layout.headerButton : theme.layout.touchTargetMinimum,
        alignItems: 'center',
        justifyContent: 'center',
        ...(onNavy && {
          borderRadius: theme.radius.button,
          backgroundColor: theme.colors.onNavyButton,
        }),
      }}
    >
      <Icon
        name="back"
        size={onNavy ? theme.layout.iconXLarge : undefined}
        color={onNavy ? theme.colors.onNavy : theme.colors.text}
      />
    </Pressable>
  )
}
