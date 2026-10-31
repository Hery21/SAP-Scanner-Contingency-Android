import { Pressable, Text, View } from 'react-native'
import { LANGUAGES, LANGUAGE_NAMES } from '../../i18n/languages'
import { useI18n } from '../../i18n/useI18n'
import { useAppTheme } from '../../theme/useAppTheme'

// A small pill for the navy sign-in header that shows both languages as two short codes (ID, EN), with the chosen one filled white.
// Both are shown, so that nobody has to guess whether a press selects the one on the pill or the other one. For a screen reader each
// is named in itself ("Bahasa Indonesia", "English"), as in the language switch.
// It is made for the navy header, so it uses the brand colours and looks the same in both colour schemes. Elsewhere, Settings
// (Phase 2) uses the LanguageSwitch. The pill is as high as the compact button of the theme, and each part has a small hit slop.
export function LanguageToggle() {
  const { theme } = useAppTheme()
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
        borderColor: theme.colors.onBrand,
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
              backgroundColor: chosen ? theme.colors.onBrand : 'transparent',
            }}
          >
            <Text
              numberOfLines={1}
              style={{
                color: chosen ? theme.colors.brand : theme.colors.onBrand,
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
