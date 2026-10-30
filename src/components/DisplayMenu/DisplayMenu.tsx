import { useEffect, useState, type PropsWithChildren } from 'react'
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { useI18n } from '../../i18n/useI18n'
import type { AppTheme } from '../../theme/theme'
import { useAppTheme } from '../../theme/useAppTheme'
import { LanguageSwitch } from '../LanguageSwitch/LanguageSwitch'
import { nativeDriverFor } from '../TextField/floatingLabel'
import { ThemeSwitch } from '../ThemeSwitch/ThemeSwitch'

// How long the card takes to come in, in milliseconds.
export const MENU_REVEAL_MS = 150

// How far the card slides down while it comes in.
const REVEAL_SLIDE = 6

// The widest the card gets, so that it does not stretch over a tablet.
const CARD_MAX_WIDTH = 320

// Where the content of the screen under the menu starts: below the button, with a margin above and below it.
export function displayMenuInset(theme: Pick<AppTheme, 'spacing' | 'layout'>): number {
  return theme.spacing.sm + theme.layout.touchTargetMinimum + theme.spacing.sm
}

// The card with the two switches. It exists only while the menu is open, so each opening starts a new move, and the move is stopped
// when the card closes or goes away, so no timer is left behind. It fades in and slides down a little.
// shortcut: no exit animation. It goes at once.
function Card({ children }: PropsWithChildren) {
  const { theme } = useAppTheme()
  const [progress] = useState(() => new Animated.Value(0))
  useEffect(() => {
    const reveal = Animated.timing(progress, {
      toValue: 1,
      duration: MENU_REVEAL_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: nativeDriverFor(Platform.OS),
    })
    reveal.start()
    return () => {
      reveal.stop()
    }
  }, [progress])
  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [-REVEAL_SLIDE, 0] })
  return (
    <Animated.View
      testID="display-menu-popover"
      style={{
        width: '100%',
        maxWidth: CARD_MAX_WIDTH,
        padding: theme.spacing.md,
        gap: theme.spacing.md,
        borderRadius: theme.radius.large,
        borderWidth: theme.layout.borderWidth,
        borderColor: theme.colors.border,
        backgroundColor: theme.colors.surfaceRaised,
        boxShadow: '0px 6px 16px rgba(0, 0, 0, 0.25)',
        opacity: progress,
        transform: [{ translateY }],
      }}
    >
      {children}
    </Animated.View>
  )
}

// A small button at the top right that says the language and the theme ("ID · Sistem"). Pressing it opens a card under it with the
// language switch and the theme switch. A press outside the card, or on the button again, closes it. It is drawn over the screen, not
// in a Modal: the sign-in screen is already a modal route, and a modal over a modal is a known problem on iOS. The screen has to start
// its content below it: displayMenuInset says where. Put it after the content, so that it is drawn on top.
// The Android back button is not handled here. Phase 1.9b makes back leave the sign-in; it should close this menu first.
export function DisplayMenu() {
  const { theme, preference } = useAppTheme()
  const { language, messages } = useI18n()
  const [open, setOpen] = useState(false)
  return (
    <View testID="display-menu" pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      {open ? (
        <Pressable
          testID="display-menu-backdrop"
          accessible={false}
          importantForAccessibility="no"
          onPress={() => setOpen(false)}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      <View
        testID="display-menu-bar"
        pointerEvents="box-none"
        style={{
          position: 'absolute',
          top: theme.spacing.sm,
          left: theme.layout.screenPadding,
          right: theme.layout.screenPadding,
          alignItems: 'flex-end',
        }}
      >
        <Pressable
          testID="display-menu-button"
          accessibilityRole="button"
          accessibilityLabel={messages.display.label}
          accessibilityState={{ expanded: open }}
          onPress={() => setOpen((current) => !current)}
          style={{ height: theme.layout.touchTargetMinimum, justifyContent: 'center' }}
        >
          {({ pressed }) => (
            <View
              testID="display-menu-pill"
              style={{
                height: theme.layout.compactButtonHeight,
                flexDirection: 'row',
                alignItems: 'center',
                gap: theme.spacing.sm,
                paddingHorizontal: theme.spacing.md,
                borderRadius: theme.radius.pill,
                borderWidth: theme.layout.borderWidth,
                borderColor: open ? theme.colors.primary : theme.colors.fieldBorder,
                backgroundColor: theme.colors.surfaceRaised,
                opacity: pressed ? theme.opacity.pressed : 1,
              }}
            >
              <Text
                style={{
                  color: theme.colors.text,
                  fontFamily: theme.typography.family.medium,
                  fontSize: theme.typography.size.bodySmall,
                  lineHeight: theme.typography.lineHeight.bodySmall,
                }}
              >
                {language.toUpperCase() + ' · ' + messages.theme[preference]}
              </Text>
              <View
                testID="display-menu-chevron"
                style={{
                  width: theme.layout.iconSmall / 2,
                  height: theme.layout.iconSmall / 2,
                  borderRightWidth: theme.layout.iconStroke,
                  borderBottomWidth: theme.layout.iconStroke,
                  borderColor: theme.colors.textSecondary,
                  marginTop: open ? theme.spacing.xs / 2 : -theme.spacing.xs / 2,
                  transform: [{ rotate: open ? '-135deg' : '45deg' }],
                }}
              />
            </View>
          )}
        </Pressable>
        {open ? (
          <Card>
            <LanguageSwitch />
            <ThemeSwitch />
          </Card>
        ) : null}
      </View>
    </View>
  )
}
