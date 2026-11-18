import { fireEvent, render, screen } from '@testing-library/react-native'
import { I18nProvider } from '../../i18n/I18nProvider'
import { LANGUAGE_NAMES, type Language } from '../../i18n/languages'
import { enMessages } from '../../i18n/locales/en'
import { idMessages } from '../../i18n/locales/id'
import { darkPalette, layout, lightPalette, radius } from '../../theme/tokens'
import { TOGGLE_THEME, ThemeToggle, Themed, isChecked, styleOf } from '../componentTestSupport'
import { LanguageToggle } from './LanguageToggle'

function renderToggle(initialLanguage?: Language, onBrand = false) {
  render(
    <Themed>
      <ThemeToggle />
      <I18nProvider initialLanguage={initialLanguage}>
        <LanguageToggle onBrand={onBrand} />
      </I18nProvider>
    </Themed>,
  )
}

describe('LanguageToggle', () => {
  it('shows both languages as two short codes, so that no press has to be guessed', () => {
    renderToggle()
    expect(screen.getByText('ID')).toBeTruthy()
    expect(screen.getByText('EN')).toBeTruthy()
  })
  it('names each language in itself for a screen reader', () => {
    renderToggle()
    expect(screen.getByLabelText(LANGUAGE_NAMES.id)).toBeTruthy()
    expect(screen.getByLabelText(LANGUAGE_NAMES.en)).toBeTruthy()
  })
  it('marks Indonesian as the chosen language at first', () => {
    renderToggle()
    expect(isChecked(screen.getByLabelText(LANGUAGE_NAMES.id))).toBe(true)
    expect(isChecked(screen.getByLabelText(LANGUAGE_NAMES.en))).toBe(false)
  })
  it('marks the language it was started in', () => {
    renderToggle('en')
    expect(isChecked(screen.getByLabelText(LANGUAGE_NAMES.en))).toBe(true)
    expect(isChecked(screen.getByLabelText(LANGUAGE_NAMES.id))).toBe(false)
  })
  it('changes the language when the other one is pressed, and back', () => {
    renderToggle()
    fireEvent.press(screen.getByLabelText(LANGUAGE_NAMES.en))
    expect(isChecked(screen.getByLabelText(LANGUAGE_NAMES.en))).toBe(true)
    expect(isChecked(screen.getByLabelText(LANGUAGE_NAMES.id))).toBe(false)
    fireEvent.press(screen.getByLabelText(LANGUAGE_NAMES.id))
    expect(isChecked(screen.getByLabelText(LANGUAGE_NAMES.id))).toBe(true)
  })
  it('keeps the language when the chosen one is pressed again', () => {
    renderToggle()
    fireEvent.press(screen.getByLabelText(LANGUAGE_NAMES.id))
    expect(isChecked(screen.getByLabelText(LANGUAGE_NAMES.id))).toBe(true)
    expect(isChecked(screen.getByLabelText(LANGUAGE_NAMES.en))).toBe(false)
  })
  it('is a group of two choices for a screen reader, labelled in the current language', () => {
    renderToggle()
    expect(screen.getByLabelText(idMessages.language.label).props.accessibilityRole).toBe(
      'radiogroup',
    )
    expect(screen.getAllByRole('radio')).toHaveLength(2)
    fireEvent.press(screen.getByLabelText(LANGUAGE_NAMES.en))
    expect(screen.getByLabelText(enMessages.language.label).props.accessibilityRole).toBe(
      'radiogroup',
    )
  })
  it('has the ids language-toggle, language-toggle-id and language-toggle-en', () => {
    renderToggle()
    expect(screen.getByTestId('language-toggle')).toBeTruthy()
    expect(screen.getByTestId('language-toggle-id')).toBeTruthy()
    expect(screen.getByTestId('language-toggle-en')).toBeTruthy()
  })
})

describe('LanguageToggle on the light header', () => {
  it('is a primary outline with the chosen language filled primary and the other one in primary text', () => {
    renderToggle()
    expect(styleOf(screen.getByTestId('language-toggle')).borderColor).toBe(lightPalette.primary)
    expect(styleOf(screen.getByTestId('language-toggle-id')).backgroundColor).toBe(
      lightPalette.primary,
    )
    expect(styleOf(screen.getByText('ID')).color).toBe(lightPalette.onPrimary)
    expect(styleOf(screen.getByText('EN')).color).toBe(lightPalette.primary)
  })
  it('follows the dark theme', () => {
    renderToggle()
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(styleOf(screen.getByTestId('language-toggle')).borderColor).toBe(darkPalette.primary)
    expect(styleOf(screen.getByText('ID')).color).toBe(darkPalette.onPrimary)
  })
})

describe('LanguageToggle on the blue sign-in header (onBrand): the same in both colour schemes', () => {
  it('is a small white outline on the header, as high as the compact button', () => {
    renderToggle(undefined, true)
    const pill = styleOf(screen.getByTestId('language-toggle'))
    expect(pill.flexDirection).toBe('row')
    expect(pill.height).toBe(layout.compactButtonHeight)
    expect(pill.borderRadius).toBe(radius.pill)
    expect(pill.borderWidth).toBe(layout.borderWidth)
    expect(pill.borderColor).toBe(lightPalette.onBrand)
    expect(pill.backgroundColor).toBe('transparent')
  })
  it('fills the chosen language white with navy text, and leaves the other clear with white text', () => {
    renderToggle(undefined, true)
    const chosen = () => styleOf(screen.getByTestId('language-toggle-id'))
    const other = () => styleOf(screen.getByTestId('language-toggle-en'))
    expect(chosen().backgroundColor).toBe(lightPalette.onBrand)
    expect(styleOf(screen.getByText('ID')).color).toBe(lightPalette.brand)
    expect(other().backgroundColor).toBe('transparent')
    expect(styleOf(screen.getByText('EN')).color).toBe(lightPalette.onBrand)
  })
  it('looks the same in the dark theme', () => {
    renderToggle(undefined, true)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(styleOf(screen.getByTestId('language-toggle')).borderColor).toBe(darkPalette.onBrand)
    expect(styleOf(screen.getByTestId('language-toggle-id')).backgroundColor).toBe(
      darkPalette.onBrand,
    )
    expect(styleOf(screen.getByText('ID')).color).toBe(darkPalette.brand)
    expect(styleOf(screen.getByText('EN')).color).toBe(darkPalette.onBrand)
  })
  it('rounds each language like the outline, and keeps them inside its border', () => {
    renderToggle(undefined, true)
    const part = styleOf(screen.getByTestId('language-toggle-id'))
    expect(part.borderRadius).toBe(radius.pill)
    expect(part.height).toBe(layout.compactButtonHeight - 2 * layout.borderWidth)
  })
  it('writes the chosen language in a heavier font than the other', () => {
    renderToggle(undefined, true)
    expect(styleOf(screen.getByText('ID')).fontFamily).toBe('Inter_600SemiBold')
    expect(styleOf(screen.getByText('EN')).fontFamily).toBe('Inter_500Medium')
  })
  it('keeps each code on one line', () => {
    renderToggle(undefined, true)
    expect(screen.getByText('ID').props.numberOfLines).toBe(1)
  })
})
