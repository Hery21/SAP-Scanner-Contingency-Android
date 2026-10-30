import { fireEvent, render, screen } from '@testing-library/react-native'
import { Pressable, Text } from 'react-native'
import { I18nProvider } from '../../i18n/I18nProvider'
import type { Language } from '../../i18n/languages'
import { enMessages } from '../../i18n/locales/en'
import { idMessages } from '../../i18n/locales/id'
import { useI18n } from '../../i18n/useI18n'
import { darkPalette, lightPalette } from '../../theme/tokens'
import { Themed, isChecked, styleOf } from '../componentTestSupport'
import { ThemeSwitch } from './ThemeSwitch'

// A button that changes the language, to prove that the texts of the switch follow it.
function ChangeLanguage() {
  const { toggleLanguage } = useI18n()
  return (
    <Pressable onPress={toggleLanguage}>
      <Text>change language</Text>
    </Pressable>
  )
}

function renderSwitch(initialLanguage?: Language) {
  render(
    <Themed>
      <I18nProvider initialLanguage={initialLanguage}>
        <ChangeLanguage />
        <ThemeSwitch />
      </I18nProvider>
    </Themed>,
  )
}

describe('ThemeSwitch', () => {
  it('offers system, light and dark, in Indonesian at first, with its label', () => {
    renderSwitch()
    expect(screen.getByText(idMessages.theme.label)).toBeTruthy()
    expect(screen.getByText(idMessages.theme.system)).toBeTruthy()
    expect(screen.getByText(idMessages.theme.light)).toBeTruthy()
    expect(screen.getByText(idMessages.theme.dark)).toBeTruthy()
  })
  it('offers them in English when the language is English', () => {
    renderSwitch('en')
    expect(screen.getByText(enMessages.theme.label)).toBeTruthy()
    expect(screen.getByText(enMessages.theme.system)).toBeTruthy()
    expect(screen.getByText(enMessages.theme.light)).toBeTruthy()
    expect(screen.getByText(enMessages.theme.dark)).toBeTruthy()
  })
  it('changes its texts when the language changes', () => {
    renderSwitch()
    fireEvent.press(screen.getByText('change language'))
    expect(screen.getByText(enMessages.theme.label)).toBeTruthy()
    expect(screen.getByText(enMessages.theme.dark)).toBeTruthy()
    expect(screen.queryByText(idMessages.theme.dark)).toBeNull()
  })
  it('is a group of three choices for a screen reader, labelled in the current language', () => {
    renderSwitch()
    expect(screen.getByLabelText(idMessages.theme.label).props.accessibilityRole).toBe('radiogroup')
    expect(screen.getAllByRole('radio')).toHaveLength(3)
  })
  it('has the ids theme-system, theme-light and theme-dark', () => {
    renderSwitch()
    expect(screen.getByTestId('theme-system')).toBeTruthy()
    expect(screen.getByTestId('theme-light')).toBeTruthy()
    expect(screen.getByTestId('theme-dark')).toBeTruthy()
  })
  it('starts on system, which is what the provider starts on', () => {
    renderSwitch()
    expect(isChecked(screen.getByLabelText(idMessages.theme.system))).toBe(true)
    expect(isChecked(screen.getByLabelText(idMessages.theme.light))).toBe(false)
    expect(isChecked(screen.getByLabelText(idMessages.theme.dark))).toBe(false)
  })
  it('turns the theme dark when dark is pressed, and the chosen option shows it', () => {
    renderSwitch()
    fireEvent.press(screen.getByLabelText(idMessages.theme.dark))
    expect(isChecked(screen.getByLabelText(idMessages.theme.dark))).toBe(true)
    expect(isChecked(screen.getByLabelText(idMessages.theme.system))).toBe(false)
    expect(styleOf(screen.getByTestId('theme-dark')).backgroundColor).toBe(darkPalette.primary)
    expect(styleOf(screen.getByTestId('theme-system')).backgroundColor).toBe('transparent')
  })
  it('turns the theme light again when light is pressed', () => {
    renderSwitch()
    fireEvent.press(screen.getByLabelText(idMessages.theme.dark))
    fireEvent.press(screen.getByLabelText(idMessages.theme.light))
    expect(isChecked(screen.getByLabelText(idMessages.theme.light))).toBe(true)
    expect(styleOf(screen.getByTestId('theme-light')).backgroundColor).toBe(lightPalette.primary)
  })
  it('goes back to following the device when system is pressed', () => {
    renderSwitch()
    fireEvent.press(screen.getByLabelText(idMessages.theme.dark))
    fireEvent.press(screen.getByLabelText(idMessages.theme.system))
    expect(isChecked(screen.getByLabelText(idMessages.theme.system))).toBe(true)
    expect(isChecked(screen.getByLabelText(idMessages.theme.dark))).toBe(false)
  })
  it('keeps the choice when the language changes', () => {
    renderSwitch()
    fireEvent.press(screen.getByLabelText(idMessages.theme.dark))
    fireEvent.press(screen.getByText('change language'))
    expect(isChecked(screen.getByLabelText(enMessages.theme.dark))).toBe(true)
  })
})
