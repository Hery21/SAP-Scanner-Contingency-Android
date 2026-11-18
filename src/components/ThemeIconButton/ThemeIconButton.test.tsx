import { fireEvent, render, screen } from '@testing-library/react-native'
import { I18nProvider } from '../../i18n/I18nProvider'
import { enMessages } from '../../i18n/locales/en'
import { idMessages } from '../../i18n/locales/id'
import { layout } from '../../theme/tokens'
import { Themed, styleOf } from '../componentTestSupport'
import { ThemeIconButton } from './ThemeIconButton'

function renderButton(initialLanguage?: 'en' | 'id') {
  render(
    <Themed>
      <I18nProvider initialLanguage={initialLanguage}>
        <ThemeIconButton />
      </I18nProvider>
    </Themed>,
  )
}

describe('ThemeIconButton', () => {
  it('is a button that names what a press does: in the light theme it offers the dark one', () => {
    renderButton()
    expect(screen.getByRole('button', { name: idMessages.theme.toDark })).toBeTruthy()
  })
  it('switches to the dark theme, and then offers the light one, and back', () => {
    renderButton()
    fireEvent.press(screen.getByRole('button', { name: idMessages.theme.toDark }))
    fireEvent.press(screen.getByRole('button', { name: idMessages.theme.toLight }))
    expect(screen.getByRole('button', { name: idMessages.theme.toDark })).toBeTruthy()
  })
  it('speaks English when the language is English', () => {
    renderButton('en')
    expect(screen.getByRole('button', { name: enMessages.theme.toDark })).toBeTruthy()
  })
  it('is at least as big as the smallest touch target', () => {
    renderButton()
    const style = styleOf(screen.getByTestId('theme-icon-button'))
    expect(style.minWidth).toBeGreaterThanOrEqual(layout.touchTargetMinimum)
    expect(style.minHeight).toBeGreaterThanOrEqual(layout.touchTargetMinimum)
  })
})
