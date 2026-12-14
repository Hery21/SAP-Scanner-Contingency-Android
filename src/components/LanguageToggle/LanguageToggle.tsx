import { Pressable, Text, View } from 'react-native'
import { LANGUAGES, LANGUAGE_NAMES } from '../../i18n/languages'
import { useI18n } from '../../i18n/useI18n'
import { useAppTheme } from '../../theme/useAppTheme'

// A small pill for the header that shows both languages as two short codes (ID, EN), with the chosen one filled.
// Both are shown, so that nobody has to guess whether a press selects the one on the pill or the other one. For a screen reader each
// is named in itself ("Bahasa Indonesia", "English"), as in the language switch.
// It is primary on the header.
// The pill is as high as the compact button of the theme, and each part has a small hit slop.
// onNavy: drawn in white, for the navy header of Konsep C. big: the 56 dp box of the log-in header instead of the small pill.
export function LanguageToggle({
  onNavy = false,
  big = false,
}: {
  onNavy?: boolean
  big?: boolean
}) {
  const { theme } = useAppTheme()
  const accent = onNavy ? theme.colors.onNavy : theme.colors.primary
  const onAccent = onNavy ? theme.colors.navy : theme.colors.onPrimary
  const { language, messages, setLanguage } = useI18n()
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={messages.language.label}
      testID="language-toggle"
      style={{
        height: big ? theme.layout.headerButton : theme.layout.compactButtonHeight,
        flexDirection: 'row',
        alignItems: 'center',
        // On navy: a 56 dp box with round corners and a white outline, the chosen language a white block inside it.
        borderRadius: big ? theme.radius.button : theme.radius.pill,
        padding: big ? theme.spacing.xs : 0,
        borderWidth: big ? theme.layout.inputBorderWidth : theme.layout.borderWidth,
        borderColor: accent,
        backgroundColor: 'transparent',
      }}
    >
      {LANGUAGES.map((option) => {
        const chosen = option === language
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityLabel={LANGUAGE_NAMES[option]}
            accessibilityState={{ checked: chosen }}
            hitSlop={theme.spacing.xs}
            onPress={() => {
              if (!chosen) setLanguage(option)
            }}
            testID={'language-toggle-' + option}
            style={{
              height: big
                ? theme.layout.headerButton -
                  2 * theme.spacing.xs -
                  2 * theme.layout.inputBorderWidth
                : theme.layout.compactButtonHeight - 2 * theme.layout.borderWidth,
              minWidth: big
                ? theme.layout.headerButton - theme.spacing.sm
                : theme.layout.touchTargetMinimum,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: theme.spacing.md,
              borderRadius: big ? theme.radius.large - 1 : theme.radius.pill,
              backgroundColor: chosen ? accent : 'transparent',
            }}
          >
            <Text
              numberOfLines={1}
              style={{
                color: chosen ? onAccent : accent,
                fontFamily: big
                  ? theme.typography.family.bold
                  : chosen
                    ? theme.typography.family.semibold
                    : theme.typography.family.medium,
                fontSize: theme.typography.size.bodySmall,
                lineHeight: theme.typography.lineHeight.bodySmall,
              }}
            >
              {option.toUpperCase()}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}
