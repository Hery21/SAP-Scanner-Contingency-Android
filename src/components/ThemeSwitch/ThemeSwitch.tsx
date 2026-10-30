import { useI18n } from '../../i18n/useI18n'
import type { ThemePreference } from '../../theme/ThemeProvider'
import { useAppTheme } from '../../theme/useAppTheme'
import { SegmentedControl, type SegmentOption } from '../SegmentedControl/SegmentedControl'

// System first: it follows the phone, which is where the provider starts.
const CHOICES: readonly ThemePreference[] = ['system', 'light', 'dark']

// Picks the theme of the app: follow the phone, always light, or always dark. The choice is kept in memory only, as the language is.
// shortcut: words, not icons. Swap the labels for icons later without touching the control.
export function ThemeSwitch() {
  const { preference, setPreference } = useAppTheme()
  const { messages } = useI18n()
  const options: SegmentOption<ThemePreference>[] = CHOICES.map((choice) => ({
    value: choice,
    label: messages.theme[choice],
    testID: 'theme-' + choice,
  }))
  return (
    <SegmentedControl
      label={messages.theme.label}
      options={options}
      value={preference}
      onChange={setPreference}
      testID="theme-switch"
    />
  )
}
