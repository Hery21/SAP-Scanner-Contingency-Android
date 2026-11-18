import { render, screen } from '@testing-library/react-native'
import { styleOf } from '../components/componentTestSupport'
import { LanguageToggle } from '../components/LanguageToggle/LanguageToggle'
import { I18nProvider } from '../i18n/I18nProvider'
import type { Language } from '../i18n/languages'
import { enMessages } from '../i18n/locales/en'
import { darkTheme, lightTheme } from '../theme/theme'
import { ThemeProvider } from '../theme/ThemeProvider'
import { layout } from '../theme/tokens'
import { createSignInScreenOptions, SignInHeaderRight } from './signInHeader'
import { APP_TITLE } from './stackOptions'

jest.mock('../auth/useAuth', () => ({ useAuth: () => ({ status: 'signedOut' }) }))

describe('createSignInScreenOptions', () => {
  it('is a modal, with the title of the app for the system and no title in the header', () => {
    const options = createSignInScreenOptions(lightTheme)
    expect(options.presentation).toBe('modal')
    expect(options.title).toBe(APP_TITLE)
    expect(options.headerTitle).toBe('')
  })
  it.each([
    ['light', lightTheme],
    ['dark', darkTheme],
  ])(
    'has a navy header with white controls and no line under it, in the %s theme',
    (_name, theme) => {
      const options = createSignInScreenOptions(theme)
      expect(options.headerStyle.backgroundColor).toBe(theme.colors.brand)
      expect(options.headerTintColor).toBe(theme.colors.onBrand)
      expect(options.headerShadowVisible).toBe(false)
    },
  )
  it('has the same header in the light and in the dark theme, because the picture under it is navy in both', () => {
    expect(createSignInScreenOptions(lightTheme).headerStyle).toEqual(
      createSignInScreenOptions(darkTheme).headerStyle,
    )
  })
  it('has no back button: the sign-in is the only screen of a user who is signed out', () => {
    const options = createSignInScreenOptions(lightTheme)
    expect(options.headerBackVisible).toBe(false)
    expect('headerLeft' in options).toBe(false)
  })
  it('puts the language toggle on the right of the header', () => {
    expect(createSignInScreenOptions(lightTheme).headerRight().type).toBe(SignInHeaderRight)
  })
})

describe('SignInHeaderRight: the gap', () => {
  function renderRight(initialLanguage?: Language) {
    render(
      <ThemeProvider>
        <I18nProvider initialLanguage={initialLanguage}>
          <SignInHeaderRight />
        </I18nProvider>
      </ThemeProvider>,
    )
  }
  it('holds the language toggle', () => {
    renderRight()
    expect(screen.getByTestId('sign-in-header-right')).toContainElement(
      screen.getByTestId('language-toggle'),
    )
    expect(screen.UNSAFE_getByType(LanguageToggle)).toBeTruthy()
  })
  it('keeps the toggle away from the right edge of the screen by the screen padding, so that it lines up with the card', () => {
    renderRight()
    expect(styleOf(screen.getByTestId('sign-in-header-right')).marginRight).toBe(
      layout.screenPadding,
    )
  })
  it('puts the gap on its box and not on the toggle, so that the toggle stays a plain control', () => {
    renderRight()
    expect(styleOf(screen.getByTestId('language-toggle')).marginRight).toBeUndefined()
  })
  it('still offers both languages, in the language of the screen', () => {
    renderRight('en')
    expect(screen.getByLabelText(enMessages.language.label)).toBeTruthy()
    expect(screen.getAllByRole('radio')).toHaveLength(2)
  })
})
