import { fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import type { ReactNode } from 'react'
import { Pressable, Text } from 'react-native'
import type { ApiResult } from '../api/callApi'
import { AuthProvider } from '../auth/AuthProvider'
import type { SignInPresenter, WriteOutcome } from '../auth/authController'
import { NOW, makeWorld } from '../auth/authTestSupport'
import { createMemoryAdapter, createSessionStore } from '../auth/sessionStore'
import { useAuth } from '../auth/useAuth'
import { styleOf } from '../components/componentTestSupport'
import { LanguageToggle } from '../components/LanguageToggle/LanguageToggle'
import { I18nProvider } from '../i18n/I18nProvider'
import type { Language } from '../i18n/languages'
import { enMessages } from '../i18n/locales/en'
import { idMessages } from '../i18n/locales/id'
import { darkTheme, lightTheme } from '../theme/theme'
import { ThemeProvider } from '../theme/ThemeProvider'
import { lightPalette, layout } from '../theme/tokens'
import { SignInBackButton, createSignInScreenOptions, SignInHeaderRight } from './signInHeader'
import { APP_TITLE } from './stackOptions'

const mockRouter = { canGoBack: jest.fn(() => true), back: jest.fn(), replace: jest.fn() }
jest.mock('expo-router', () => ({ useRouter: () => mockRouter }))

beforeEach(() => {
  mockRouter.canGoBack.mockReturnValue(true)
  mockRouter.back.mockClear()
  mockRouter.replace.mockClear()
})

type Options = {
  presenter?: SignInPresenter
  initialLanguage?: Language
  children?: ReactNode
}

function renderBack(options: Options = {}) {
  const world = makeWorld()
  const store = createSessionStore(createMemoryAdapter(), () => NOW)
  render(
    <ThemeProvider>
      <I18nProvider initialLanguage={options.initialLanguage}>
        <AuthProvider store={store} deps={world.deps} presenter={options.presenter} now={() => NOW}>
          <SignInBackButton />
          {options.children}
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>,
  )
  return { world }
}

// A button that starts a write, as a screen would, so that the sign-in is opened by the controller.
function WriteButton({ onOutcome }: { onOutcome: (outcome: WriteOutcome) => void }) {
  const { runWrite } = useAuth()
  return (
    <Pressable
      onPress={() => {
        const call = (): Promise<ApiResult> =>
          Promise.resolve({ ok: true, status: 204, body: undefined })
        void runWrite(call).then(onOutcome)
      }}
    >
      <Text>start write</Text>
    </Pressable>
  )
}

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
  it('puts the back button on the left of the header', () => {
    expect(createSignInScreenOptions(lightTheme).headerLeft().type).toBe(SignInBackButton)
  })
  it('puts the language toggle on the right of the header', () => {
    expect(createSignInScreenOptions(lightTheme).headerRight().type).toBe(SignInHeaderRight)
  })
})

describe('SignInBackButton: what it shows', () => {
  it('is a button named Kembali at first', () => {
    renderBack()
    expect(screen.getByRole('button', { name: idMessages.signIn.back })).toBeTruthy()
  })
  it('is named in English when the language is English', () => {
    renderBack({ initialLanguage: 'en' })
    expect(screen.getByRole('button', { name: enMessages.signIn.back })).toBeTruthy()
  })
  it('has the id sign-in-back', () => {
    renderBack()
    expect(screen.getByTestId('sign-in-back')).toBeTruthy()
  })
  it('draws a white chevron, for the navy header', () => {
    renderBack()
    expect(styleOf(screen.getByTestId('sign-in-back-chevron')).borderColor).toBe(
      lightPalette.onBrand,
    )
  })
})

describe('SignInBackButton: leaving', () => {
  it('goes back to the screen below when there is one, when nothing is waiting', () => {
    renderBack()
    fireEvent.press(screen.getByTestId('sign-in-back'))
    expect(mockRouter.back).toHaveBeenCalledTimes(1)
    expect(mockRouter.replace).not.toHaveBeenCalled()
  })
  it('goes to the home page when there is no screen below', () => {
    mockRouter.canGoBack.mockReturnValue(false)
    renderBack()
    fireEvent.press(screen.getByTestId('sign-in-back'))
    expect(mockRouter.replace).toHaveBeenCalledWith('/')
    expect(mockRouter.back).not.toHaveBeenCalled()
  })
  it('sends nothing to the server', () => {
    const { world } = renderBack()
    fireEvent.press(screen.getByTestId('sign-in-back'))
    expect(world.seen.signIn).toHaveLength(0)
  })
  it('cancels the waiting write, sends nothing and leaves', async () => {
    const presenter = { open: jest.fn(), close: jest.fn() }
    const outcomes: WriteOutcome[] = []
    const { world } = renderBack({
      presenter,
      children: <WriteButton onOutcome={(outcome) => outcomes.push(outcome)} />,
    })
    fireEvent.press(screen.getByText('start write'))
    await waitFor(() => expect(presenter.open).toHaveBeenCalledTimes(1))
    fireEvent.press(screen.getByTestId('sign-in-back'))
    await waitFor(() => expect(outcomes).toEqual([{ kind: 'cancelled' }]))
    expect(mockRouter.back).toHaveBeenCalledTimes(1)
    expect(world.seen.signIn).toHaveLength(0)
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
