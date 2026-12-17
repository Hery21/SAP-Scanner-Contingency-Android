import { Pressable, View } from 'react-native'
import { SvgXml } from 'react-native-svg'
import { LANGUAGES, LANGUAGE_NAMES } from '../../i18n/languages'
import { useI18n } from '../../i18n/useI18n'
import { useAppTheme } from '../../theme/useAppTheme'
import { FLAGS } from './flags'

const FLAG_WIDTH = 24
const FLAG_HEIGHT = 16

// A small box for the header that shows both languages as two flags (Indonesia, UK), with the chosen one on a filled background and the other dimmed.
// Both are shown, so that nobody has to guess whether a press selects the one on the pill or the other one. For a screen reader each
// is named in itself ("Bahasa Indonesia", "English"), as in the language switch.
// It is primary on the header.
// The pill is as high as the compact button of the theme, and each part has a small hit slop.
// onNavy: drawn in white, for the navy header of Konsep C.
export function LanguageToggle({ onNavy = false }: { onNavy?: boolean }) {
  const { theme } = useAppTheme()
  const accent = onNavy ? theme.colors.onNavy : theme.colors.primary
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
        borderRadius: theme.radius.button,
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
              borderRadius: theme.radius.input,
              backgroundColor: chosen ? accent : 'transparent',
            }}
          >
            <View
              accessible={false}
              style={{
                width: FLAG_WIDTH,
                height: FLAG_HEIGHT,
                overflow: 'hidden',
                // the white of the Indonesian flag would vanish on the white of the chosen part
                borderWidth: theme.layout.borderWidth,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.small,
                opacity: chosen ? 1 : theme.opacity.disabled,
              }}
            >
              <SvgXml
                xml={FLAGS[option]}
                width="100%"
                height="100%"
                preserveAspectRatio="xMidYMid slice"
              />
            </View>
          </Pressable>
        )
      })}
    </View>
  )
}
