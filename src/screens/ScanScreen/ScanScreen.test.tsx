import { fireEvent, render, screen } from '@testing-library/react-native'
import { I18nProvider } from '../../i18n/I18nProvider'
import type { Language } from '../../i18n/languages'
import { enMessages } from '../../i18n/locales/en'
import { idMessages } from '../../i18n/locales/id'
import { TOGGLE_THEME, ThemeToggle, Themed, styleOf } from '../../components/componentTestSupport'
import { darkPalette, lightPalette } from '../../theme/tokens'
import { ScanScreen } from './ScanScreen'

function renderScan(initialLanguage?: Language) {
  render(
    <Themed>
      <ThemeToggle />
      <I18nProvider initialLanguage={initialLanguage}>
        <ScanScreen />
      </I18nProvider>
    </Themed>,
  )
}

describe('ScanScreen', () => {
  it('says that the scanner is not there yet, in Indonesian at first', () => {
    renderScan()
    expect(screen.getByTestId('scan-placeholder').props.children).toBe(idMessages.scan.placeholder)
  })
  it('says it in English when the language is English', () => {
    renderScan('en')
    expect(screen.getByTestId('scan-placeholder').props.children).toBe(enMessages.scan.placeholder)
  })
  it('follows both colour schemes', () => {
    renderScan()
    expect(styleOf(screen.getByTestId('scan-screen')).backgroundColor).toBe(lightPalette.background)
    expect(styleOf(screen.getByTestId('scan-placeholder')).color).toBe(lightPalette.textSecondary)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(styleOf(screen.getByTestId('scan-screen')).backgroundColor).toBe(darkPalette.background)
    expect(styleOf(screen.getByTestId('scan-placeholder')).color).toBe(darkPalette.textSecondary)
  })
  it('fills the screen and puts the text in the middle', () => {
    renderScan()
    const style = styleOf(screen.getByTestId('scan-screen'))
    expect(style.flex).toBe(1)
    expect(style.alignItems).toBe('center')
    expect(style.justifyContent).toBe('center')
  })
})
