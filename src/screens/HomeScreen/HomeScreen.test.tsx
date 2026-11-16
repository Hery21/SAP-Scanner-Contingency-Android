import { fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import type { ReactNode } from 'react'
import { Pressable, Text } from 'react-native'
import { AuthProvider } from '../../auth/AuthProvider'
import type { SignInPresenter } from '../../auth/authController'
import { NOW, credentials, flush, makeWorld, sessionOf } from '../../auth/authTestSupport'
import type { Session } from '../../auth/parseSignInResponse'
import { createMemoryAdapter, createSessionStore } from '../../auth/sessionStore'
import { useAuth } from '../../auth/useAuth'
import { TOGGLE_THEME, ThemeToggle, styleOf } from '../../components/componentTestSupport'
import { I18nProvider } from '../../i18n/I18nProvider'
import { format } from '../../i18n/format'
import type { Language } from '../../i18n/languages'
import { enMessages } from '../../i18n/locales/en'
import { idMessages } from '../../i18n/locales/id'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { darkPalette, lightPalette } from '../../theme/tokens'
import { HomeScreen } from './HomeScreen'
import type { ApiMode } from '../../config/apiMode/resolveApiMode'

// The name and the user name of the contract success example, which sessionOf reads.
const DISPLAY_NAME = 'Example Operator'
const USER_NAME = 'operator'

type Options = {
  stored?: Session
  presenter?: SignInPresenter
  showDevTools?: boolean
  apiMode?: ApiMode
  initialLanguage?: Language
  children?: ReactNode
}

async function renderHome(options: Options = {}) {
  const store = createSessionStore(createMemoryAdapter(), () => NOW)
  if (options.stored) await store.save(options.stored)
  const world = makeWorld()
  render(
    <ThemeProvider>
      <I18nProvider initialLanguage={options.initialLanguage}>
        <AuthProvider store={store} deps={world.deps} presenter={options.presenter} now={() => NOW}>
          <ThemeToggle />
          <HomeScreen showDevTools={options.showDevTools} apiMode={options.apiMode} />
          {options.children}
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>,
  )
  return { store, world }
}

// Signs in the way the sign-in screen does, so that the controller closes the modal and replays the write.
function SignInButton() {
  const { signIn } = useAuth()
  return (
    <Pressable onPress={() => void signIn(credentials)}>
      <Text>do sign in</Text>
    </Pressable>
  )
}

describe('HomeScreen: who is signed in', () => {
  it('says that nobody is signed in once the stored session has been read', async () => {
    await renderHome()
    expect(await screen.findByText(idMessages.home.notSignedIn)).toBeTruthy()
  })
  it('shows the name of the signed-in user', async () => {
    await renderHome({ stored: sessionOf('token-old') })
    expect(
      await screen.findByText(format(idMessages.home.signedInAs, { name: DISPLAY_NAME })),
    ).toBeTruthy()
    expect(screen.queryByText(idMessages.home.notSignedIn)).toBeNull()
  })
  it('shows the user name when the display name is empty', async () => {
    const session = sessionOf('token-old')
    await renderHome({ stored: { ...session, user: { ...session.user, name: '' } } })
    expect(
      await screen.findByText(format(idMessages.home.signedInAs, { name: USER_NAME })),
    ).toBeTruthy()
  })
  it('speaks English when the language is English', async () => {
    await renderHome({ stored: sessionOf('token-old'), initialLanguage: 'en' })
    expect(
      await screen.findByText(format(enMessages.home.signedInAs, { name: DISPLAY_NAME })),
    ).toBeTruthy()
  })
  it('follows both colour schemes', async () => {
    await renderHome({ stored: sessionOf('token-old') })
    await screen.findByTestId('home-user')
    expect(styleOf(screen.getByTestId('home-screen')).backgroundColor).toBe(lightPalette.background)
    expect(styleOf(screen.getByTestId('home-user')).color).toBe(lightPalette.text)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(styleOf(screen.getByTestId('home-screen')).backgroundColor).toBe(darkPalette.background)
    expect(styleOf(screen.getByTestId('home-user')).color).toBe(darkPalette.text)
  })
})

describe('HomeScreen: the development buttons', () => {
  it('shows them in development, which is when __DEV__ is true, if it is not told otherwise', async () => {
    await renderHome()
    await screen.findByText(idMessages.home.notSignedIn)
    expect(screen.queryByTestId('home-dev-write') !== null).toBe(__DEV__)
  })
  it('shows neither of them when it is told to hide them, also when someone is signed in', async () => {
    await renderHome({ stored: sessionOf('token-old'), showDevTools: false })
    await screen.findByTestId('home-user')
    expect(screen.queryByTestId('home-dev-write')).toBeNull()
    expect(screen.queryByTestId('home-dev-sign-out')).toBeNull()
  })
  it('shows the sign-out button only when someone is signed in', async () => {
    await renderHome({ showDevTools: true })
    await screen.findByText(idMessages.home.notSignedIn)
    expect(screen.getByTestId('home-dev-write')).toBeTruthy()
    expect(screen.queryByTestId('home-dev-sign-out')).toBeNull()
  })
  it('opens the sign-in when a write is started with nobody signed in, and shows the name after the sign-in, with the modal closed', async () => {
    const presenter = { open: jest.fn(), close: jest.fn() }
    await renderHome({ presenter, showDevTools: true, children: <SignInButton /> })
    await screen.findByText(idMessages.home.notSignedIn)
    fireEvent.press(screen.getByTestId('home-dev-write'))
    await waitFor(() => expect(presenter.open).toHaveBeenCalledTimes(1))
    fireEvent.press(screen.getByText('do sign in'))
    expect(
      await screen.findByText(format(idMessages.home.signedInAs, { name: DISPLAY_NAME })),
    ).toBeTruthy()
    await waitFor(() => expect(presenter.close).toHaveBeenCalledTimes(1))
  })
  it('opens no sign-in when a write is started with someone signed in', async () => {
    const presenter = { open: jest.fn(), close: jest.fn() }
    await renderHome({ stored: sessionOf('token-old'), presenter, showDevTools: true })
    await screen.findByText(format(idMessages.home.signedInAs, { name: DISPLAY_NAME }))
    fireEvent.press(screen.getByTestId('home-dev-write'))
    await flush()
    expect(presenter.open).not.toHaveBeenCalled()
  })
  it('signs out with the sign-out button, which then goes away', async () => {
    const { store } = await renderHome({ stored: sessionOf('token-old'), showDevTools: true })
    await screen.findByText(format(idMessages.home.signedInAs, { name: DISPLAY_NAME }))
    fireEvent.press(screen.getByTestId('home-dev-sign-out'))
    expect(await screen.findByText(idMessages.home.notSignedIn)).toBeTruthy()
    expect(screen.queryByTestId('home-dev-sign-out')).toBeNull()
    expect(await store.load()).toBeNull()
  })
  it('labels the buttons in the language that is chosen', async () => {
    await renderHome({ stored: sessionOf('token-old'), showDevTools: true, initialLanguage: 'en' })
    await screen.findByTestId('home-user')
    expect(screen.getByText(enMessages.home.devWrite)).toBeTruthy()
    expect(screen.getByText(enMessages.home.devSignOut)).toBeTruthy()
  })
})
describe('HomeScreen: which API it talks to', () => {
  const line = () => screen.getByTestId('home-api-mode')
  it('says that the mock is in use, and that no backend is, in Indonesian at first', async () => {
    await renderHome({ showDevTools: true, apiMode: 'mock' })
    await screen.findByText(idMessages.home.notSignedIn)
    expect(line().props.children).toBe(idMessages.home.devApiMock)
  })
  it('says that the backend is in use when the mode is live', async () => {
    await renderHome({ showDevTools: true, apiMode: 'live' })
    await screen.findByText(idMessages.home.notSignedIn)
    expect(line().props.children).toBe(idMessages.home.devApiLive)
  })
  it('says it in English when the language is English', async () => {
    await renderHome({ showDevTools: true, apiMode: 'mock', initialLanguage: 'en' })
    await screen.findByText(enMessages.home.notSignedIn)
    expect(line().props.children).toBe(enMessages.home.devApiMock)
  })
  it('is part of the development block: it is not shown when the block is hidden', async () => {
    await renderHome({ showDevTools: false, apiMode: 'mock' })
    await screen.findByText(idMessages.home.notSignedIn)
    expect(screen.queryByTestId('home-api-mode')).toBeNull()
  })
  it('reads the setting when it is not told the mode, and shows one of the two lines', async () => {
    await renderHome({ showDevTools: true })
    await screen.findByText(idMessages.home.notSignedIn)
    expect([idMessages.home.devApiMock, idMessages.home.devApiLive]).toContain(
      line().props.children,
    )
  })
  it('is written in the secondary text colour, in light and in dark', async () => {
    await renderHome({ showDevTools: true, apiMode: 'mock' })
    await screen.findByText(idMessages.home.notSignedIn)
    expect(styleOf(line()).color).toBe(lightPalette.textSecondary)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(styleOf(line()).color).toBe(darkPalette.textSecondary)
  })
})
