import { Pressable, Text, View } from 'react-native'
import { LANGUAGES, LANGUAGE_NAMES } from '../../i18n/languages'
import { useI18n } from '../../i18n/useI18n'
import { useAppTheme } from '../../theme/useAppTheme'

// A small pill for the header that shows both languages as two short codes (ID, EN), with the chosen one filled white.
// Both are shown, so that nobody has to guess whether a press selects the one on the pill or the other one. For a screen reader each
// is named in itself ("Bahasa Indonesia", "English"), as in the language switch.
// It is primary on the light header; with onBrand (the blue sign-in header) it is white and looks the same in both colour schemes.
// The pill is as high as the compact button of the theme, and each part has a small hit slop.
export function LanguageToggle({ onBrand = false }: { onBrand?: boolean }) {
  const { theme } = useAppTheme()
  const accent = onBrand ? theme.colors.onBrand : theme.colors.primary
  const onAccent = onBrand ? theme.colors.brand : theme.colors.onPrimary
  const { language, messages, setLanguage } = useI18n()
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={messages.language.label}
      testID="language-toggle"
      style={{
        height: theme.layout.compactButtonHeight,
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: theme.radius.pill,
        borderWidth: theme.layout.borderWidth,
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
              height: theme.layout.compactButtonHeight - 2 * theme.layout.borderWidth,
              minWidth: theme.layout.touchTargetMinimum,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: theme.spacing.md,
              borderRadius: theme.radius.pill,
              backgroundColor: chosen ? accent : 'transparent',
            }}
          >
            <Text
              numberOfLines={1}
              style={{
                color: chosen ? onAccent : accent,
                fontFamily: chosen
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
