import { SegmentedControl, type SegmentOption } from '../SegmentedControl/SegmentedControl'
import { LANGUAGES, LANGUAGE_NAMES, type Language } from '../../i18n/languages'
import { useI18n } from '../../i18n/useI18n'

// Picks the language of the app. Each language is named in itself, so that a person can find theirs without reading the
// current one. Settings (Phase 2) uses it. The sign-in screen has the small LanguageToggle in its header instead.
export function LanguageSwitch() {
  const { language, messages, setLanguage } = useI18n()
  const options: SegmentOption<Language>[] = LANGUAGES.map((option) => ({
    value: option,
    label: LANGUAGE_NAMES[option],
    testID: 'language-' + option,
  }))
  return (
    <SegmentedControl
      label={messages.language.label}
      options={options}
      value={language}
      onChange={setLanguage}
      testID="language-switch"
    />
  )
}
