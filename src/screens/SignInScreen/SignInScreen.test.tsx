import { configure, fireEvent, render, screen, waitFor, act } from '@testing-library/react-native'
import type { ReactNode } from 'react'
import { Pressable, Text, Keyboard, Platform } from 'react-native'
import signInExamples from '../../../api/components/examples/auth.sign-in.json'
import type { ApiClientDeps, ApiResult } from '../../api/callApi'
import { MAX_ATTEMPTS } from '../../api/retryPolicy'
import { problemCases, problemOf, type ContractExample } from '../../api/testSupport'
import { AuthProvider } from '../../auth/AuthProvider'
import type { SignInPresenter, WriteOutcome } from '../../auth/authController'
import { NOW, makeWorld, sessionOf, signInBody, type Routes } from '../../auth/authTestSupport'
import { createMemoryAdapter, createSessionStore } from '../../auth/sessionStore'
import { useAuth } from '../../auth/useAuth'
import { freezeAnimations } from '../../components/animationTestSupport'
import {
  TOGGLE_THEME,
  ThemeToggle,
  isBusy,
  isDisabled,
  styleOf,
} from '../../components/componentTestSupport'
import { LanguageToggle } from '../../components/LanguageToggle/LanguageToggle'
import { I18nProvider } from '../../i18n/I18nProvider'
import { format } from '../../i18n/format'
import { LANGUAGE_NAMES, type Language } from '../../i18n/languages'
import { enMessages } from '../../i18n/locales/en'
import { idMessages } from '../../i18n/locales/id'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { darkPalette, layout, lightPalette, opacity, spacing, typography } from '../../theme/tokens'
import { SignInScreen, SIGN_IN_CARD_MAX_WIDTH } from './SignInScreen'
import { StatusBar } from 'expo-status-bar'
import { keyboardEvents } from '../../components/useKeyboardVisible/useKeyboardVisible'
import { APP_TITLE } from '../../navigation/stackOptions'

// The height of the status bar of a phone. The web has none.
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 24, bottom: 0, left: 0, right: 0 }),
}))

const signIns: Record<string, ContractExample> = signInExamples
const PASSWORD = 'S3cret-pass-for-tests'
// The name of the app is drawn on two lines: the text is the same, with a line break in place of the space.
const BRAND = APP_TITLE.replace(' ', '\n')

// The whole suite runs next to 40 others, and these tests render a full screen and wait for it to settle. On a loaded machine the
// default wait of one second was not always enough, and neither was five seconds (the same tests passed alone). A wait that is
// too short is a flaky test, and a wait that is long costs nothing when the screen settles at once.
configure({ asyncUtilTimeout: 10000 })
jest.setTimeout(30000)

// The label of a field moves with an animation. These tests do not need the real one, and a timer that is still running at the
// end of a test is only noise.
const animations = freezeAnimations()
beforeEach(() => animations.hold())
afterEach(() => animations.release())

type Options = {
  routes?: Routes
  sleep?: ApiClientDeps['sleep']
  fetchImpl?: ApiClientDeps['fetchImpl']
  // Holds every answer of the fake server until the gate opens.
  gate?: Promise<void>
  presenter?: SignInPresenter
  initialLanguage?: Language
  children?: ReactNode
}

function gated(
  fetchImpl: ApiClientDeps['fetchImpl'],
  gate: Promise<void>,
): ApiClientDeps['fetchImpl'] {
  return async (url, init) => {
    await gate
    return fetchImpl(url, init)
  }
}

// A gate and the way to open it. The answer is held until the test lets it go, so nothing depends on a timer or on how fast
// the machine is.
function holdAnswer() {
  let release: () => void = () => undefined
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  return { gate, release }
}

// The sign-in screen has no Back button and no language choice of its own: they are in the header of its route. The language toggle
// is rendered next to the screen here, in the place of that header, to prove that the screen follows the language that is chosen.
function renderScreen(options: Options = {}) {
  const world = makeWorld(options.routes)
  const deps: ApiClientDeps = {
    ...world.deps,
    ...(options.sleep ? { sleep: options.sleep } : {}),
    ...(options.fetchImpl ? { fetchImpl: options.fetchImpl } : {}),
    ...(options.gate ? { fetchImpl: gated(world.deps.fetchImpl, options.gate) } : {}),
  }
  const store = createSessionStore(createMemoryAdapter(), () => NOW)
  render(
    <ThemeProvider>
      <I18nProvider initialLanguage={options.initialLanguage}>
        <AuthProvider store={store} deps={deps} presenter={options.presenter} now={() => NOW}>
          <LanguageToggle />
          <SignInScreen />
          {options.children}
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>,
  )
  return { world, store }
}

function fill(messages: typeof idMessages, userName = 'operator', password = PASSWORD) {
  fireEvent.changeText(screen.getByLabelText(messages.signIn.userName), userName)
  fireEvent.changeText(screen.getByLabelText(messages.signIn.password), password)
}

function submit() {
  fireEvent.press(screen.getByTestId('sign-in-submit'))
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

describe('SignInScreen: what is on it', () => {
  it('shows no title and no reason: the name of the app is the heading, and the reason is switched off', () => {
    renderScreen()
    expect(screen.getByText(idMessages.signIn.submit)).toBeTruthy()
    expect(screen.queryByTestId('sign-in-reason')).toBeNull()
    expect(screen.queryByTestId('sign-in-title')).toBeNull()
  })
  it('shows the warehouse photo above the card', () => {
    renderScreen()
    expect(screen.getByTestId('sign-in-photo')).toBeTruthy()
  })
  it('shows the two fields, the show-password toggle and the sign-in button', () => {
    renderScreen()
    expect(screen.getByLabelText(idMessages.signIn.userName)).toBeTruthy()
    expect(screen.getByLabelText(idMessages.signIn.password)).toBeTruthy()
    expect(screen.getByLabelText(idMessages.signIn.showPassword)).toBeTruthy()
    expect(screen.getByTestId('sign-in-submit')).toBeTruthy()
  })
  it('has no Close button: leaving is the Back button of the header', () => {
    renderScreen()
    expect(screen.queryByTestId('sign-in-close')).toBeNull()
    expect(screen.queryByText('Tutup')).toBeNull()
  })
  it('shows the word of the button once, on the button, and not again as a title', () => {
    renderScreen()
    expect(screen.getAllByText(idMessages.signIn.submit)).toHaveLength(1)
  })
  it('shows no message at first', () => {
    renderScreen()
    expect(screen.queryByTestId('sign-in-message')).toBeNull()
    expect(screen.queryByTestId('sign-in-retrying')).toBeNull()
  })
  it('starts in the language it is given', () => {
    renderScreen({ initialLanguage: 'en' })
    expect(screen.getByText(enMessages.signIn.submit)).toBeTruthy()
    expect(screen.getByLabelText(enMessages.signIn.userName)).toBeTruthy()
  })
})

describe('SignInScreen: it follows the language of the header', () => {
  it('changes the labels and the button to English, and back', () => {
    renderScreen()
    fireEvent.press(screen.getByLabelText(LANGUAGE_NAMES.en))
    expect(screen.getByText(enMessages.signIn.submit)).toBeTruthy()
    expect(screen.getByLabelText(enMessages.signIn.userName)).toBeTruthy()
    expect(screen.getByLabelText(enMessages.signIn.password)).toBeTruthy()
    expect(screen.getByLabelText(enMessages.signIn.showPassword)).toBeTruthy()
    fireEvent.press(screen.getByLabelText(LANGUAGE_NAMES.id))
    expect(screen.getByText(idMessages.signIn.submit)).toBeTruthy()
  })
  it('keeps what was typed when the language changes', () => {
    renderScreen()
    fill(idMessages, 'operator', PASSWORD)
    fireEvent.press(screen.getByLabelText(LANGUAGE_NAMES.en))
    expect(screen.getByLabelText(enMessages.signIn.userName).props.value).toBe('operator')
    expect(screen.getByLabelText(enMessages.signIn.password).props.value).toBe(PASSWORD)
  })
  it('shows an error text in the language that is chosen at that moment', async () => {
    renderScreen({
      routes: { signIn: [{ status: 401, body: problemOf(signIns, 'invalidCredentials') }] },
    })
    fill(idMessages)
    submit()
    expect(await screen.findByText(idMessages.errors.INVALID_CREDENTIALS)).toBeTruthy()
    fireEvent.press(screen.getByLabelText(LANGUAGE_NAMES.en))
    expect(await screen.findByText(enMessages.errors.INVALID_CREDENTIALS)).toBeTruthy()
  })
})

describe('SignInScreen: the colour scheme', () => {
  it('follows the light and the dark theme', () => {
    renderScreen({ children: <ThemeToggle /> })
    expect(styleOf(screen.getByTestId('sign-in-brand')).color).toBe(lightPalette.onPrimaryContainer)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(styleOf(screen.getByTestId('sign-in-brand')).color).toBe(darkPalette.onPrimaryContainer)
  })
})

describe('SignInScreen: when it can be submitted', () => {
  it('is off until both fields have something', () => {
    renderScreen()
    expect(isDisabled(screen.getByTestId('sign-in-submit'))).toBe(true)
    fireEvent.changeText(screen.getByLabelText(idMessages.signIn.userName), 'operator')
    expect(isDisabled(screen.getByTestId('sign-in-submit'))).toBe(true)
    fireEvent.changeText(screen.getByLabelText(idMessages.signIn.password), PASSWORD)
    expect(isDisabled(screen.getByTestId('sign-in-submit'))).toBe(false)
  })
  it('is off for a user name that is only spaces', () => {
    renderScreen()
    fill(idMessages, '   ', PASSWORD)
    expect(isDisabled(screen.getByTestId('sign-in-submit'))).toBe(true)
  })
  it('sends nothing when it is pressed while it is off', () => {
    const { world } = renderScreen()
    submit()
    expect(world.seen.signIn).toHaveLength(0)
  })
  it('sends the user name without the spaces around it, and the password as it is', async () => {
    const { world } = renderScreen()
    fill(idMessages, '  operator  ', ' ' + PASSWORD + ' ')
    submit()
    await waitFor(() => expect(world.seen.signIn).toHaveLength(1))
    expect(JSON.parse(world.seen.signIn[0]?.body ?? '{}')).toEqual({
      userName: 'operator',
      password: ' ' + PASSWORD + ' ',
    })
  })
  it('is submitted by the Return key on the password field, and only when it can be', async () => {
    const { world } = renderScreen()
    fireEvent(screen.getByLabelText(idMessages.signIn.password), 'submitEditing')
    expect(world.seen.signIn).toHaveLength(0)
    fill(idMessages)
    fireEvent(screen.getByLabelText(idMessages.signIn.password), 'submitEditing')
    await waitFor(() => expect(world.seen.signIn).toHaveLength(1))
  })
})

describe('SignInScreen: signing in', () => {
  it('shows that it is busy while it waits, and a second press sends nothing', async () => {
    const { gate, release } = holdAnswer()
    const { world, store } = renderScreen({ gate })
    fill(idMessages)
    submit()
    expect(await screen.findByText(idMessages.signIn.submitting)).toBeTruthy()
    expect(isBusy(screen.getByTestId('sign-in-submit'))).toBe(true)
    expect(screen.getByTestId('sign-in-submit-spinner')).toBeTruthy()
    expect(screen.getByLabelText(idMessages.signIn.userName).props.editable).toBe(false)
    submit()
    release()
    // The sign-in itself is over once the session is stored.
    await waitFor(async () => expect(await store.load()).toEqual(sessionOf('token-new')))
    expect(world.seen.signIn).toHaveLength(1)
  })
  it('goes back to normal when the call is over', async () => {
    const { gate, release } = holdAnswer()
    renderScreen({ gate })
    fill(idMessages)
    submit()
    await screen.findByText(idMessages.signIn.submitting)
    release()
    await waitFor(() => expect(screen.queryByText(idMessages.signIn.submitting)).toBeNull())
    expect(isBusy(screen.getByTestId('sign-in-submit'))).toBe(false)
    expect(screen.queryByTestId('sign-in-submit-spinner')).toBeNull()
    expect(screen.getByLabelText(idMessages.signIn.userName).props.editable).toBe(true)
  })
  it('keeps the session and clears the password from the screen', async () => {
    const { store } = renderScreen()
    fill(idMessages)
    submit()
    await waitFor(async () => expect(await store.load()).toEqual(sessionOf('token-new')))
    await waitFor(() =>
      expect(screen.getByLabelText(idMessages.signIn.password).props.value).toBe(''),
    )
    expect(screen.getByLabelText(idMessages.signIn.userName).props.value).toBe('operator')
  })
})

describe('SignInScreen: a sign-in that fails', () => {
  it('has error examples to run against', () => {
    expect(problemCases(signIns).length).toBeGreaterThan(0)
  })
  it.each(problemCases(signIns))(
    'shows the Indonesian text for the contract example %s',
    async (_name, problem) => {
      const { world } = renderScreen({
        routes: { signIn: [{ status: problem.status, body: problem }] },
      })
      fill(idMessages)
      submit()
      const message = await screen.findByTestId('sign-in-message')
      expect(message).toBeTruthy()
      expect(
        screen.getByText(idMessages.errors[problem.code as keyof typeof idMessages.errors]),
      ).toBeTruthy()
      // A wrong password and the other 4xx answers are called once; a server error is tried again.
      expect(world.seen.signIn).toHaveLength(problem.status >= 500 ? MAX_ATTEMPTS : 1)
    },
  )
  it.each(problemCases(signIns))(
    'shows the English text for the contract example %s',
    async (_name, problem) => {
      renderScreen({
        initialLanguage: 'en',
        routes: { signIn: [{ status: problem.status, body: problem }] },
      })
      fill(enMessages)
      submit()
      expect(
        await screen.findByText(enMessages.errors[problem.code as keyof typeof enMessages.errors]),
      ).toBeTruthy()
    },
  )
  it('shows the text for a failed connection after the retries', async () => {
    const fetchImpl: ApiClientDeps['fetchImpl'] = () =>
      Promise.reject(new TypeError('Network request failed'))
    renderScreen({ fetchImpl })
    fill(idMessages)
    submit()
    expect(await screen.findByText(idMessages.errors.NETWORK_ERROR)).toBeTruthy()
  })
  it('can be submitted again after a failure', async () => {
    const { world } = renderScreen({
      routes: {
        signIn: [
          { status: 401, body: problemOf(signIns, 'invalidCredentials') },
          { status: 200, body: signInBody('token-new') },
        ],
      },
    })
    fill(idMessages)
    submit()
    await screen.findByText(idMessages.errors.INVALID_CREDENTIALS)
    expect(isDisabled(screen.getByTestId('sign-in-submit'))).toBe(false)
    submit()
    await waitFor(() => expect(world.seen.signIn).toHaveLength(2))
    await waitFor(() => expect(screen.queryByTestId('sign-in-message')).toBeNull())
  })
  it('clears the message when a field is edited', async () => {
    renderScreen({
      routes: { signIn: [{ status: 401, body: problemOf(signIns, 'invalidCredentials') }] },
    })
    fill(idMessages)
    submit()
    await screen.findByTestId('sign-in-message')
    fireEvent.changeText(screen.getByLabelText(idMessages.signIn.password), 'another')
    expect(screen.queryByTestId('sign-in-message')).toBeNull()
  })
  it('never shows the text that the server sends', async () => {
    renderScreen({
      routes: {
        signIn: [
          {
            status: 403,
            body: {
              title: 'Secret title',
              detail: 'Secret detail',
              status: 403,
              code: 'ACCOUNT_LOCKED',
            },
          },
        ],
      },
    })
    fill(idMessages)
    submit()
    await screen.findByText(idMessages.errors.ACCOUNT_LOCKED)
    expect(screen.queryByText(/Secret/)).toBeNull()
  })
  it('shows an answer that it does not understand as such, and not the text of the server', async () => {
    renderScreen({ routes: { signIn: [{ status: 200, body: { accessToken: 'only-this' } }] } })
    fill(idMessages)
    submit()
    expect(await screen.findByText(idMessages.errors.UNEXPECTED_RESPONSE)).toBeTruthy()
  })
  it('shows the password setup as a notice, which a screen reader announces, and not as an error', async () => {
    renderScreen({
      routes: { signIn: [{ status: 403, body: problemOf(signIns, 'passwordSetupRequired') }] },
    })
    fill(idMessages)
    submit()
    const message = await screen.findByTestId('sign-in-message')
    expect(message.props.accessibilityLiveRegion).toBe('polite')
    expect(screen.getByText(idMessages.errors.PASSWORD_SETUP_REQUIRED)).toBeTruthy()
    expect(styleOf(message).backgroundColor).toBe(lightPalette.infoContainer)
  })
  it('shows the other failures as errors', async () => {
    renderScreen({
      routes: { signIn: [{ status: 401, body: problemOf(signIns, 'invalidCredentials') }] },
    })
    fill(idMessages)
    submit()
    const message = await screen.findByTestId('sign-in-message')
    expect(styleOf(message).backgroundColor).toBe(lightPalette.errorContainer)
  })
})

describe('SignInScreen: a call that is tried again', () => {
  it('says that it is trying again, with the numbers, and stops saying it when the call is over', async () => {
    let release: () => void = () => undefined
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    renderScreen({
      sleep: () => gate,
      routes: {
        signIn: [
          { status: 503, body: problemOf(signIns, 'authProviderUnavailable') },
          { status: 200, body: signInBody('token-new') },
        ],
      },
    })
    fill(idMessages)
    submit()
    const retrying = format(idMessages.signIn.retrying, { attempt: 2, maxAttempts: MAX_ATTEMPTS })
    expect(await screen.findByText(retrying)).toBeTruthy()
    expect(screen.getByTestId('sign-in-retrying').props.accessibilityLiveRegion).toBe('polite')
    release()
    await waitFor(() => expect(screen.queryByTestId('sign-in-retrying')).toBeNull())
  })
  it('says it in English when the language is English', async () => {
    let release: () => void = () => undefined
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    renderScreen({
      initialLanguage: 'en',
      sleep: () => gate,
      routes: {
        signIn: [
          { status: 503, body: problemOf(signIns, 'authProviderUnavailable') },
          { status: 200, body: signInBody('token-new') },
        ],
      },
    })
    fill(enMessages)
    submit()
    const retrying = format(enMessages.signIn.retrying, { attempt: 2, maxAttempts: MAX_ATTEMPTS })
    expect(await screen.findByText(retrying)).toBeTruthy()
    release()
    await waitFor(() => expect(screen.queryByTestId('sign-in-retrying')).toBeNull())
  })
})

describe('SignInScreen: with a write that is waiting for it', () => {
  it('signs in, and the controller closes the modal and lets the waiting write go ahead', async () => {
    const presenter = { open: jest.fn(), close: jest.fn() }
    const outcomes: WriteOutcome[] = []
    const { store } = renderScreen({
      presenter,
      children: <WriteButton onOutcome={(outcome) => outcomes.push(outcome)} />,
    })
    fireEvent.press(screen.getByText('start write'))
    await waitFor(() => expect(presenter.open).toHaveBeenCalledTimes(1))
    fill(idMessages)
    submit()
    await waitFor(() =>
      expect(outcomes).toEqual([
        { kind: 'done', result: { ok: true, status: 204, body: undefined } },
      ]),
    )
    expect(presenter.close).toHaveBeenCalledTimes(1)
    expect(await store.load()).toEqual(sessionOf('token-new'))
  })
})
describe('SignInScreen: the look', () => {
  const handlers = new Map<string, () => void>()
  let keyboardSpy: jest.SpyInstance

  beforeEach(() => {
    handlers.clear()
    keyboardSpy = jest.spyOn(Keyboard, 'addListener').mockImplementation(((
      event: string,
      listener: () => void,
    ) => {
      handlers.set(event, listener)
      return { remove: jest.fn() }
    }) as unknown as typeof Keyboard.addListener)
  })
  afterEach(() => keyboardSpy.mockRestore())

  const events = () => keyboardEvents(Platform.OS)
  const photo = () => screen.queryByTestId('sign-in-photo')

  it('is drawn on the background colour of the theme', () => {
    renderScreen()
    expect(styleOf(screen.getByTestId('sign-in-screen')).backgroundColor).toBe(
      lightPalette.background,
    )
  })
  it('is drawn on the dark background in the dark theme', () => {
    renderScreen({ children: <ThemeToggle /> })
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(styleOf(screen.getByTestId('sign-in-screen')).backgroundColor).toBe(
      darkPalette.background,
    )
  })
  it('keeps the whole form in a card, as wide as the screen up to a limit and in the middle', () => {
    renderScreen()
    const card = styleOf(screen.getByTestId('sign-in-card'))
    expect(card.width).toBe('100%')
    expect(card.maxWidth).toBe(SIGN_IN_CARD_MAX_WIDTH)
    expect(card.alignSelf).toBe('center')
    expect(screen.getByTestId('sign-in-card')).toContainElement(
      screen.getByTestId('sign-in-submit'),
    )
    expect(screen.getByTestId('sign-in-card')).toContainElement(
      screen.getByLabelText(idMessages.signIn.userName),
    )
  })
  it('draws the card in the surface colour with no border, in light and in dark', () => {
    renderScreen({ children: <ThemeToggle /> })
    expect(styleOf(screen.getByTestId('sign-in-card')).backgroundColor).toBe(lightPalette.surface)
    expect(styleOf(screen.getByTestId('sign-in-card')).borderWidth).toBeUndefined()
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(styleOf(screen.getByTestId('sign-in-card')).backgroundColor).toBe(darkPalette.surface)
    expect(styleOf(screen.getByTestId('sign-in-card')).borderWidth).toBeUndefined()
  })
  it('starts the name of the app below the status bar and the header, so the language toggle does not sit on it', () => {
    renderScreen()
    let box = screen.getByTestId('sign-in-brand').parent
    while (box !== null && styleOf(box).paddingTop === undefined) box = box.parent
    expect(styleOf(box!).paddingTop).toBe(24 + layout.touchTargetMinimum + spacing.lg)
  })
  it('shows the name of the app, in the deep blue of the theme, in light and in dark', () => {
    renderScreen({ children: <ThemeToggle /> })
    expect(screen.getByTestId('sign-in-brand').props.children).toBe(BRAND)
    expect(styleOf(screen.getByTestId('sign-in-brand')).color).toBe(lightPalette.onPrimaryContainer)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(styleOf(screen.getByTestId('sign-in-brand')).color).toBe(darkPalette.onPrimaryContainer)
  })
  it('keeps the name of the app the same in both languages, because a brand is not translated', () => {
    renderScreen()
    fireEvent.press(screen.getByLabelText(LANGUAGE_NAMES.en))
    expect(screen.getByTestId('sign-in-brand').props.children).toBe(BRAND)
  })
  it('shows the photo above the card, and a status bar that follows the theme', () => {
    renderScreen()
    expect(photo()).not.toBeNull()
    expect(screen.UNSAFE_getByType(StatusBar).props.style).toBe('auto')
  })
  it('hides the photo while the keyboard is open, and shows it again when it closes', () => {
    renderScreen()
    expect(photo()).not.toBeNull()
    act(() => {
      handlers.get(events().show)?.()
    })
    expect(photo()).toBeNull()
    act(() => {
      handlers.get(events().hide)?.()
    })
    expect(photo()).not.toBeNull()
  })
  it('keeps the form and what was typed while the keyboard is open', () => {
    renderScreen()
    fill(idMessages, 'operator', PASSWORD)
    act(() => {
      handlers.get(events().show)?.()
    })
    expect(screen.getByLabelText(idMessages.signIn.userName).props.value).toBe('operator')
    expect(screen.getByLabelText(idMessages.signIn.password).props.value).toBe(PASSWORD)
    expect(screen.getByTestId('sign-in-submit')).toBeTruthy()
  })
  it('keeps the name of the app as the one heading for a screen reader, now that the title is gone', () => {
    renderScreen()
    expect(screen.getByTestId('sign-in-brand').props.accessibilityRole).toBe('header')
    expect(screen.queryByTestId('sign-in-title')).toBeNull()
  })
  it('draws the name of the app on two lines', () => {
    renderScreen()
    expect(screen.getByTestId('sign-in-brand').props.children).toContain('\n')
  })
  it('keeps the tint inside the box of the photo, with the photo', () => {
    renderScreen()
    const box = screen.getByTestId('sign-in-photo-box')
    expect(box.findAllByProps({ testID: 'sign-in-photo' }).length).toBeGreaterThan(0)
    expect(box.findAllByProps({ testID: 'sign-in-photo-overlay' }).length).toBeGreaterThan(0)
  })
  it('lays a tint and a fade over the photo, which a screen reader skips and a finger goes through', () => {
    renderScreen()
    const overlay = screen.getByTestId('sign-in-photo-overlay', { includeHiddenElements: true })
    expect(overlay.props.accessibilityElementsHidden).toBe(true)
    expect(overlay.props.importantForAccessibility).toBe('no-hide-descendants')
    expect(overlay.props.pointerEvents).toBe('none')
  })
  it('takes the tint away with the photo while the keyboard is open, and brings it back', () => {
    renderScreen()
    expect(
      screen.queryByTestId('sign-in-photo-overlay', { includeHiddenElements: true }),
    ).not.toBeNull()
    act(() => {
      handlers.get(events().show)?.()
    })
    expect(
      screen.queryByTestId('sign-in-photo-overlay', { includeHiddenElements: true }),
    ).toBeNull()
    act(() => {
      handlers.get(events().hide)?.()
    })
    expect(
      screen.queryByTestId('sign-in-photo-overlay', { includeHiddenElements: true }),
    ).not.toBeNull()
  })
  it('lets the card overlap the photo, with rounded top corners and no border', () => {
    renderScreen()
    const card = styleOf(screen.getByTestId('sign-in-card'))
    expect(card.marginTop).toBeLessThan(0)
    expect(card.borderTopLeftRadius).toBeGreaterThan(0)
    expect(card.borderTopRightRadius).toBe(card.borderTopLeftRadius)
    expect(card.borderWidth).toBeUndefined()
  })
})
describe('SignInScreen: a field that is left empty', () => {
  // A field is left when it loses the focus: the TextInput gets its blur event.
  const leave = (label: string) => fireEvent(screen.getByLabelText(label), 'blur')
  const userNameError = () => screen.queryByTestId('sign-in-user-name-error')
  const passwordError = () => screen.queryByTestId('sign-in-password-error')

  it('says nothing at first', () => {
    renderScreen()
    expect(userNameError()).toBeNull()
    expect(passwordError()).toBeNull()
  })

  it('says that the user name is required when it is left empty, and says nothing of the password', () => {
    renderScreen()
    leave(idMessages.signIn.userName)
    const error = screen.getByTestId('sign-in-user-name-error')
    expect(error.props.children).toBe(idMessages.signIn.userNameRequired)
    expect(error.props.accessibilityRole).toBe('alert')
    expect(passwordError()).toBeNull()
  })

  it('says that the password is required when it is left empty, and says nothing of the user name', () => {
    renderScreen()
    leave(idMessages.signIn.password)
    expect(screen.getByTestId('sign-in-password-error').props.children).toBe(
      idMessages.signIn.passwordRequired,
    )
    expect(userNameError()).toBeNull()
  })

  it('counts a user name that is only spaces as empty', () => {
    renderScreen()
    fireEvent.changeText(screen.getByLabelText(idMessages.signIn.userName), '   ')
    leave(idMessages.signIn.userName)
    expect(screen.getByTestId('sign-in-user-name-error').props.children).toBe(
      idMessages.signIn.userNameRequired,
    )
  })

  it('says nothing about the length: one character is enough, as the owner decided', () => {
    renderScreen()
    fill(idMessages, 'a', 'b')
    leave(idMessages.signIn.userName)
    leave(idMessages.signIn.password)
    expect(userNameError()).toBeNull()
    expect(passwordError()).toBeNull()
    expect(isDisabled(screen.getByTestId('sign-in-submit'))).toBe(false)
  })

  it('takes the error away as soon as the field has something, and brings it back when it is emptied again', () => {
    renderScreen()
    leave(idMessages.signIn.userName)
    expect(userNameError()).not.toBeNull()
    fireEvent.changeText(screen.getByLabelText(idMessages.signIn.userName), 'o')
    expect(userNameError()).toBeNull()
    fireEvent.changeText(screen.getByLabelText(idMessages.signIn.userName), '')
    expect(userNameError()).not.toBeNull()
  })

  it('keeps the button off while a field is empty, with the error shown', () => {
    renderScreen()
    leave(idMessages.signIn.userName)
    fireEvent.changeText(screen.getByLabelText(idMessages.signIn.password), PASSWORD)
    expect(userNameError()).not.toBeNull()
    expect(isDisabled(screen.getByTestId('sign-in-submit'))).toBe(true)
  })

  it('follows the language of the header', () => {
    renderScreen()
    leave(idMessages.signIn.userName)
    leave(idMessages.signIn.password)
    fireEvent.press(screen.getByLabelText(LANGUAGE_NAMES.en))
    expect(screen.getByTestId('sign-in-user-name-error').props.children).toBe(
      enMessages.signIn.userNameRequired,
    )
    expect(screen.getByTestId('sign-in-password-error').props.children).toBe(
      enMessages.signIn.passwordRequired,
    )
  })

  it('says what is missing when the Return key cannot send, and sends nothing', () => {
    const { world } = renderScreen()
    fireEvent(screen.getByLabelText(idMessages.signIn.password), 'submitEditing')
    expect(userNameError()).not.toBeNull()
    expect(passwordError()).not.toBeNull()
    expect(world.seen.signIn).toHaveLength(0)
  })

  it('says only what is missing when the Return key cannot send', () => {
    renderScreen()
    fireEvent.changeText(screen.getByLabelText(idMessages.signIn.userName), 'operator')
    fireEvent(screen.getByLabelText(idMessages.signIn.password), 'submitEditing')
    expect(userNameError()).toBeNull()
    expect(passwordError()).not.toBeNull()
  })

  it('does not say that the password is required after a sign-in that cleared it', async () => {
    renderScreen()
    fill(idMessages)
    leave(idMessages.signIn.password)
    submit()
    await waitFor(() =>
      expect(screen.getByLabelText(idMessages.signIn.password).props.value).toBe(''),
    )
    expect(passwordError()).toBeNull()
  })
})

describe('SignInScreen: the look of the mockup', () => {
  // Edge to edge with the overlay, the first row of pixels of the photo shows through as a line on a phone screen.
  it('starts the photo under the solid top of the fade, so that no line shows above it', () => {
    renderScreen()
    expect(styleOf(screen.getByTestId('sign-in-photo')).top).toBe(spacing.xs)
  })
  it('draws the name of the app in the heading size, smaller than the display size', () => {
    renderScreen()
    const brand = styleOf(screen.getByTestId('sign-in-brand'))
    expect(brand.fontSize).toBe(typography.size.heading)
    expect(brand.lineHeight).toBe(typography.lineHeight.heading)
  })
  it('draws the photo at the size of its box, not at the size of the file', () => {
    renderScreen()
    expect(styleOf(screen.getByTestId('sign-in-photo'))).toMatchObject({
      width: '100%',
      height: '100%',
    })
  })
  it('has an icon in each field: a person for the user name, a lock for the password', () => {
    renderScreen()
    expect(screen.getByTestId('icon-user', { includeHiddenElements: true })).toBeTruthy()
    expect(screen.getByTestId('icon-lock', { includeHiddenElements: true })).toBeTruthy()
  })
  it('shows the button that is still off as a faded blue one, not a grey one', () => {
    renderScreen()
    const style = styleOf(screen.getByTestId('sign-in-submit'))
    expect(style.backgroundColor).toBe(lightPalette.primary)
    expect(style.opacity).toBe(opacity.disabled)
  })
})
