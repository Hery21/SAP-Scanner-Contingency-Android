import { fireEvent, render, screen } from '@testing-library/react-native'
import { I18nProvider } from '../../i18n/I18nProvider'
import { LANGUAGE_NAMES, type Language } from '../../i18n/languages'
import { enMessages } from '../../i18n/locales/en'
import { idMessages } from '../../i18n/locales/id'
import { darkPalette, lightPalette } from '../../theme/tokens'
import { TOGGLE_THEME, ThemeToggle, Themed, isChecked, styleOf } from '../componentTestSupport'
import { LanguageSwitch } from './LanguageSwitch'

function renderSwitch(initialLanguage?: Language) {
  render(
    <Themed>
      <ThemeToggle />
      <I18nProvider initialLanguage={initialLanguage}>
        <LanguageSwitch />
      </I18nProvider>
    </Themed>,
  )
}

describe('LanguageSwitch', () => {
  it('offers both languages, each named in itself', () => {
    renderSwitch()
    expect(screen.getByText(LANGUAGE_NAMES.id)).toBeTruthy()
    expect(screen.getByText(LANGUAGE_NAMES.en)).toBeTruthy()
  })
  it('marks Indonesian as the chosen language at first', () => {
    renderSwitch()
    expect(isChecked(screen.getByLabelText(LANGUAGE_NAMES.id))).toBe(true)
    expect(isChecked(screen.getByLabelText(LANGUAGE_NAMES.en))).toBe(false)
  })
  it('marks the language it was started in', () => {
    renderSwitch('en')
    expect(isChecked(screen.getByLabelText(LANGUAGE_NAMES.en))).toBe(true)
    expect(isChecked(screen.getByLabelText(LANGUAGE_NAMES.id))).toBe(false)
  })
  it('labels the group in the current language, and the label follows the language', () => {
    renderSwitch()
    expect(screen.getByText(idMessages.language.label)).toBeTruthy()
    fireEvent.press(screen.getByLabelText(LANGUAGE_NAMES.en))
    expect(screen.getByText(enMessages.language.label)).toBeTruthy()
    expect(screen.queryByText(idMessages.language.label)).toBeNull()
  })
  it('changes the language when the other one is pressed, and back', () => {
    renderSwitch()
    fireEvent.press(screen.getByLabelText(LANGUAGE_NAMES.en))
    expect(isChecked(screen.getByLabelText(LANGUAGE_NAMES.en))).toBe(true)
    expect(isChecked(screen.getByLabelText(LANGUAGE_NAMES.id))).toBe(false)
    fireEvent.press(screen.getByLabelText(LANGUAGE_NAMES.id))
    expect(isChecked(screen.getByLabelText(LANGUAGE_NAMES.id))).toBe(true)
  })
  it('keeps the language when the chosen one is pressed again', () => {
    renderSwitch()
    fireEvent.press(screen.getByLabelText(LANGUAGE_NAMES.id))
    expect(isChecked(screen.getByLabelText(LANGUAGE_NAMES.id))).toBe(true)
  })
  it('is a group of two choices for a screen reader, labelled in the current language', () => {
    renderSwitch()
    expect(screen.getByLabelText(idMessages.language.label).props.accessibilityRole).toBe(
      'radiogroup',
    )
    expect(screen.getAllByRole('radio')).toHaveLength(2)
  })
  it('keeps the ids that other tests may look for', () => {
    renderSwitch()
    expect(screen.getByTestId('language-id')).toBeTruthy()
    expect(screen.getByTestId('language-en')).toBeTruthy()
  })
  it('gives both languages the same width, as one segmented control', () => {
    renderSwitch()
    expect(styleOf(screen.getByTestId('language-id')).flex).toBe(1)
    expect(styleOf(screen.getByTestId('language-en')).flex).toBe(1)
  })
  it('colours the chosen language with the primary colour, and leaves the other clear, in light and in dark', () => {
    renderSwitch()
    const chosen = () => screen.getByLabelText(LANGUAGE_NAMES.id)
    expect(styleOf(chosen()).backgroundColor).toBe(lightPalette.primary)
    expect(styleOf(screen.getByText(LANGUAGE_NAMES.id)).color).toBe(lightPalette.onPrimary)
    expect(styleOf(screen.getByLabelText(LANGUAGE_NAMES.en)).backgroundColor).toBe('transparent')
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(styleOf(chosen()).backgroundColor).toBe(darkPalette.primary)
    expect(styleOf(screen.getByText(LANGUAGE_NAMES.id)).color).toBe(darkPalette.onPrimary)
    expect(styleOf(screen.getByLabelText(LANGUAGE_NAMES.en)).backgroundColor).toBe('transparent')
  })
})
