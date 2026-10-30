import { Pressable, StyleSheet, Text, View } from 'react-native'
import { LANGUAGES, LANGUAGE_NAMES } from '../../i18n/languages'
import { useI18n } from '../../i18n/useI18n'
import { useAppTheme } from '../../theme/useAppTheme'

// Picks the language of the app. Each language is named in itself, so that a person can find theirs without reading the
// current one. It is on the sign-in screen, and Settings (Phase 2) gets it too.
export function LanguageSwitch() {
  const { theme } = useAppTheme()
  const { language, messages, setLanguage } = useI18n()

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={messages.language.label}
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: theme.spacing.sm,
      }}
    >
      <Text
        style={{
          color: theme.colors.textSecondary,
          fontFamily: theme.typography.family.medium,
          fontSize: theme.typography.size.bodySmall,
          lineHeight: theme.typography.lineHeight.bodySmall,
        }}
      >
        {messages.language.label}
      </Text>
      {LANGUAGES.map((option) => {
        const chosen = option === language
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityLabel={LANGUAGE_NAMES[option]}
            accessibilityState={{ checked: chosen }}
            onPress={() => setLanguage(option)}
            testID={'language-' + option}
            style={{
              minHeight: theme.layout.touchTargetMinimum,
              justifyContent: 'center',
              paddingHorizontal: theme.spacing.md,
              borderRadius: theme.radius.pill,
              // The thinnest line the screen can draw: the theme has no border width.
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: chosen ? theme.colors.primary : theme.colors.border,
              backgroundColor: chosen ? theme.colors.primary : theme.colors.surface,
            }}
          >
            <Text
              style={{
                color: chosen ? theme.colors.onPrimary : theme.colors.text,
                fontFamily: theme.typography.family.medium,
                fontSize: theme.typography.size.body,
                lineHeight: theme.typography.lineHeight.body,
              }}
            >
              {LANGUAGE_NAMES[option]}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}
