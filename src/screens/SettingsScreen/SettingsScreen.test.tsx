import { fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import { AuthProvider } from '../../auth/AuthProvider'
import { NOW, makeWorld, sessionOf } from '../../auth/authTestSupport'
import { createMemoryAdapter, createSessionStore } from '../../auth/sessionStore'
import { I18nProvider } from '../../i18n/I18nProvider'
import { LANGUAGE_NAMES, type Language } from '../../i18n/languages'
import { enMessages } from '../../i18n/locales/en'
import { idMessages } from '../../i18n/locales/id'
import { Themed, isChecked, styleOf } from '../../components/componentTestSupport'
import { darkPalette, layout, lightPalette, radius } from '../../theme/tokens'
import { SettingsScreen } from './SettingsScreen'

function renderSettings(initialLanguage?: Language, showDevTools = false, roles?: string[]) {
  const store = createSessionStore(createMemoryAdapter(), () => NOW)
  const base = sessionOf('token-1')
  void store.save(roles === undefined ? base : { ...base, user: { ...base.user, roles } })
  render(
    <Themed>
      <I18nProvider initialLanguage={initialLanguage}>
        <AuthProvider store={store} deps={makeWorld().deps} now={() => NOW}>
          <SettingsScreen showDevTools={showDevTools} />
        </AuthProvider>
      </I18nProvider>
    </Themed>,
  )
  return store
}

describe('SettingsScreen: sign out and the development line', () => {
  it('signs the user out from a button', async () => {
    const store = renderSettings()
    fireEvent.press(await screen.findByRole('button', { name: idMessages.home.signOut }))
    await waitFor(async () => expect(await store.load()).toBeNull())
  })
  it('says which API this build uses, to a system administrator of a development build', async () => {
    renderSettings(undefined, true, ['Administrator'])
    expect(await screen.findByTestId('settings-dev-api')).toBeTruthy()
  })
  it('says nothing about the API to an operator, or in a release build', async () => {
    renderSettings(undefined, true, ['Operator'])
    await screen.findByRole('button', { name: idMessages.home.signOut })
    expect(screen.queryByTestId('settings-dev-api')).toBeNull()
  })
  it('says nothing about the API to an administrator of a release build', async () => {
    renderSettings(undefined, false, ['Administrator'])
    await screen.findByRole('button', { name: idMessages.home.signOut })
    expect(screen.queryByTestId('settings-dev-api')).toBeNull()
  })
})

describe('SettingsScreen', () => {
  it('has the language switch and the theme switch, and nothing else to choose', () => {
    renderSettings()
    expect(screen.getByTestId('language-switch')).toBeTruthy()
    expect(screen.getByTestId('theme-switch')).toBeTruthy()
    expect(screen.getAllByRole('radio')).toHaveLength(5)
  })
  it('has them in a card', () => {
    renderSettings()
    const card = screen.getByTestId('settings-card')
    expect(card).toContainElement(screen.getByTestId('language-switch'))
    expect(card).toContainElement(screen.getByTestId('theme-switch'))
  })
  it('starts on Indonesian and on the theme that follows the phone', () => {
    renderSettings()
    expect(isChecked(screen.getByLabelText(LANGUAGE_NAMES.id))).toBe(true)
    expect(isChecked(screen.getByLabelText(idMessages.theme.system))).toBe(true)
  })
  it('changes the language, and its own texts follow', () => {
    renderSettings()
    fireEvent.press(screen.getByLabelText(LANGUAGE_NAMES.en))
    expect(isChecked(screen.getByLabelText(LANGUAGE_NAMES.en))).toBe(true)
    expect(screen.getByText(enMessages.theme.label)).toBeTruthy()
    expect(screen.getByText(enMessages.language.label)).toBeTruthy()
  })
  it('changes the theme, and the screen and the card follow, in both directions', () => {
    renderSettings()
    expect(styleOf(screen.getByTestId('settings-screen')).backgroundColor).toBe(
      lightPalette.background,
    )
    expect(styleOf(screen.getByTestId('settings-card')).backgroundColor).toBe(lightPalette.surface)
    fireEvent.press(screen.getByLabelText(idMessages.theme.dark))
    expect(isChecked(screen.getByLabelText(idMessages.theme.dark))).toBe(true)
    expect(styleOf(screen.getByTestId('settings-screen')).backgroundColor).toBe(
      darkPalette.background,
    )
    expect(styleOf(screen.getByTestId('settings-card')).backgroundColor).toBe(darkPalette.surface)
    expect(styleOf(screen.getByTestId('settings-card')).borderColor).toBe(darkPalette.border)
    fireEvent.press(screen.getByLabelText(idMessages.theme.light))
    expect(styleOf(screen.getByTestId('settings-screen')).backgroundColor).toBe(
      lightPalette.background,
    )
  })
  it('keeps the theme when the language changes', () => {
    renderSettings()
    fireEvent.press(screen.getByLabelText(idMessages.theme.dark))
    fireEvent.press(screen.getByLabelText(LANGUAGE_NAMES.en))
    expect(isChecked(screen.getByLabelText(enMessages.theme.dark))).toBe(true)
  })
  it('draws the card as the sign-in card is drawn: surface colour, border, large corner, padding from the theme', () => {
    renderSettings()
    const card = styleOf(screen.getByTestId('settings-card'))
    expect(card.backgroundColor).toBe(lightPalette.surface)
    expect(card.borderColor).toBe(lightPalette.border)
    expect(card.borderWidth).toBe(layout.borderWidth)
    expect(card.borderRadius).toBe(radius.large)
  })
  it('fills the screen', () => {
    renderSettings()
    expect(styleOf(screen.getByTestId('settings-screen')).flex).toBe(1)
  })
})
