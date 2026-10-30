import { configure, fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import type { ReactNode } from 'react'
import { Pressable, Text } from 'react-native'
import signInExamples from '../../../api/components/examples/auth.sign-in.json'
import type { ApiClientDeps, ApiResult } from '../../api/callApi'
import { MAX_ATTEMPTS } from '../../api/retryPolicy'
import { problemCases, problemOf, type ContractExample } from '../../api/testSupport'
import { AuthProvider } from '../../auth/AuthProvider'
import type { SignInPresenter, WriteOutcome } from '../../auth/authController'
import { NOW, makeWorld, sessionOf, signInBody, type Routes } from '../../auth/authTestSupport'
import { createMemoryAdapter, createSessionStore } from '../../auth/sessionStore'
import { useAuth } from '../../auth/useAuth'
import { isBusy, isDisabled, styleOf } from '../../components/componentTestSupport'
import { I18nProvider } from '../../i18n/I18nProvider'
import { format } from '../../i18n/format'
import { LANGUAGE_NAMES, type Language } from '../../i18n/languages'
import { enMessages } from '../../i18n/locales/en'
import { idMessages } from '../../i18n/locales/id'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { lightPalette, darkPalette } from '../../theme/tokens'
import { SignInScreen } from './SignInScreen'
import { freezeAnimations } from '../../components/animationTestSupport'

const signIns: Record<string, ContractExample> = signInExamples
const PASSWORD = 'S3cret-pass-for-tests'

// The whole suite runs next to 28 others, and these tests render a full screen and wait for it to settle. On a loaded machine
// the default wait of one second was not always enough (the same tests passed alone). A wait that is too short is a flaky test,
// and a wait that is long costs nothing when the screen settles at once.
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
  onClose?: () => void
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

function renderScreen(options: Options = {}) {
  const world = makeWorld(options.routes)
  const deps: ApiClientDeps = {
    ...world.deps,
    ...(options.sleep ? { sleep: options.sleep } : {}),
    ...(options.fetchImpl ? { fetchImpl: options.fetchImpl } : {}),
    ...(options.gate ? { fetchImpl: gated(world.deps.fetchImpl, options.gate) } : {}),
  }
  const store = createSessionStore(createMemoryAdapter(), () => NOW)
  const onClose = options.onClose ?? jest.fn()
  render(
    <ThemeProvider>
      <I18nProvider initialLanguage={options.initialLanguage}>
        <AuthProvider store={store} deps={deps} presenter={options.presenter} now={() => NOW}>
          <SignInScreen onClose={onClose} />
          {options.children}
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>,
  )
  return { world, store, onClose }
}

function fill(messages: typeof idMessages, userName = 'operator', password = PASSWORD) {
  fireEvent.changeText(screen.getByLabelText(messages.signIn.userName), userName)
  fireEvent.changeText(screen.getByLabelText(messages.signIn.password), password)
}

// The language and theme switches are in a small menu that is closed at first. These open it, if it is not open, and choose.
function openMenu() {
  fireEvent.press(screen.getByTestId('display-menu-button'))
}
function chooseLanguage(language: Language) {
  if (screen.queryByTestId('display-menu-popover') === null) openMenu()
  fireEvent.press(screen.getByLabelText(LANGUAGE_NAMES[language]))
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
  it('shows the title and the reason, in Indonesian at first', () => {
    renderScreen()
    expect(screen.getByTestId('sign-in-title').props.children).toBe(idMessages.signIn.title)
    expect(screen.getByTestId('sign-in-reason').props.children).toBe(idMessages.signIn.reason)
  })

  it('shows the two fields, the show-password toggle, the sign-in button and the close button', () => {
    renderScreen()
    expect(screen.getByLabelText(idMessages.signIn.userName)).toBeTruthy()
    expect(screen.getByLabelText(idMessages.signIn.password)).toBeTruthy()
    expect(screen.getByLabelText(idMessages.signIn.showPassword)).toBeTruthy()
    expect(screen.getByTestId('sign-in-submit')).toBeTruthy()
    expect(screen.getByTestId('sign-in-close')).toBeTruthy()
    expect(screen.getByText(idMessages.signIn.close)).toBeTruthy()
  })

  it('shows the title as a heading for a screen reader', () => {
    renderScreen()
    expect(screen.getByTestId('sign-in-title').props.accessibilityRole).toBe('header')
  })

  it('shows no message at first', () => {
    renderScreen()
    expect(screen.queryByTestId('sign-in-message')).toBeNull()
    expect(screen.queryByTestId('sign-in-retrying')).toBeNull()
  })

  it('starts in the language it is given', () => {
    renderScreen({ initialLanguage: 'en' })
    expect(screen.getByTestId('sign-in-title').props.children).toBe(enMessages.signIn.title)
    expect(screen.getByLabelText(enMessages.signIn.userName)).toBeTruthy()
  })
})

describe('SignInScreen: the language switch is on the screen', () => {
  it('offers both languages', () => {
    renderScreen()
    // the menu is closed at first, so open it
    openMenu()
    expect(screen.getByLabelText(LANGUAGE_NAMES.id)).toBeTruthy()
    expect(screen.getByLabelText(LANGUAGE_NAMES.en)).toBeTruthy()
  })

  it('changes the title, the labels, the buttons and the reason to English, and back', () => {
    renderScreen()
    chooseLanguage('en')
    expect(screen.getByTestId('sign-in-title').props.children).toBe(enMessages.signIn.title)
    expect(screen.getByTestId('sign-in-reason').props.children).toBe(enMessages.signIn.reason)
    expect(screen.getByLabelText(enMessages.signIn.userName)).toBeTruthy()
    expect(screen.getByLabelText(enMessages.signIn.password)).toBeTruthy()
    expect(screen.getByLabelText(enMessages.signIn.showPassword)).toBeTruthy()
    expect(screen.getByText(enMessages.signIn.close)).toBeTruthy()
    chooseLanguage('id')
    expect(screen.getByTestId('sign-in-title').props.children).toBe(idMessages.signIn.title)
  })

  it('keeps what was typed when the language changes', () => {
    renderScreen()
    fill(idMessages, 'operator', PASSWORD)
    chooseLanguage('en')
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
    chooseLanguage('en')
    expect(await screen.findByText(enMessages.errors.INVALID_CREDENTIALS)).toBeTruthy()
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

  it('does not close itself: that is for the presenter of the controller', async () => {
    const { store, onClose } = renderScreen()
    fill(idMessages)
    submit()
    await waitFor(async () => expect(await store.load()).not.toBeNull())
    expect(onClose).not.toHaveBeenCalled()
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
  it('cancels the waiting write, sends nothing and leaves the screen when Close is pressed', async () => {
    const presenter = { open: jest.fn(), close: jest.fn() }
    const outcomes: WriteOutcome[] = []
    const { onClose, world } = renderScreen({
      presenter,
      children: <WriteButton onOutcome={(outcome) => outcomes.push(outcome)} />,
    })
    fireEvent.press(screen.getByText('start write'))
    await waitFor(() => expect(presenter.open).toHaveBeenCalledTimes(1))
    fireEvent.press(screen.getByTestId('sign-in-close'))
    await waitFor(() => expect(outcomes).toEqual([{ kind: 'cancelled' }]))
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(world.seen.signIn).toHaveLength(0)
  })

  it('signs in, and the controller closes the modal and lets the waiting write go ahead', async () => {
    const presenter = { open: jest.fn(), close: jest.fn() }
    const outcomes: WriteOutcome[] = []
    const { onClose, store } = renderScreen({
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
    expect(onClose).not.toHaveBeenCalled()
    expect(await store.load()).toEqual(sessionOf('token-new'))
  })

  it('can be closed when nothing is waiting, and calls onClose', () => {
    const { onClose } = renderScreen()
    fireEvent.press(screen.getByTestId('sign-in-close'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
describe('SignInScreen: the language and theme menu', () => {
  it('shows one small button, and none of the switches, at first', () => {
    renderScreen()
    expect(screen.getByTestId('display-menu-button')).toBeTruthy()
    expect(screen.getByText('ID · ' + idMessages.theme.system)).toBeTruthy()
    expect(screen.queryByLabelText(LANGUAGE_NAMES.en)).toBeNull()
    expect(screen.queryByLabelText(idMessages.theme.dark)).toBeNull()
  })
  it('offers the switches when the button is pressed, in the language of the screen', () => {
    renderScreen()
    openMenu()
    expect(screen.getByLabelText(idMessages.theme.system)).toBeTruthy()
    expect(screen.getByLabelText(idMessages.theme.light)).toBeTruthy()
    expect(screen.getByLabelText(idMessages.theme.dark)).toBeTruthy()
    chooseLanguage('en')
    expect(screen.getByLabelText(enMessages.theme.system)).toBeTruthy()
    expect(screen.getByLabelText(enMessages.theme.dark)).toBeTruthy()
    expect(screen.getByText('EN · ' + enMessages.theme.system)).toBeTruthy()
  })
  it('turns the screen dark when dark is pressed, and light again when light is pressed', () => {
    renderScreen()
    openMenu()
    expect(styleOf(screen.getByTestId('sign-in-title')).color).toBe(lightPalette.text)
    fireEvent.press(screen.getByLabelText(idMessages.theme.dark))
    expect(styleOf(screen.getByTestId('sign-in-title')).color).toBe(darkPalette.text)
    fireEvent.press(screen.getByLabelText(idMessages.theme.light))
    expect(styleOf(screen.getByTestId('sign-in-title')).color).toBe(lightPalette.text)
  })
  it('keeps what was typed when the theme changes', () => {
    renderScreen()
    fill(idMessages, 'operator', PASSWORD)
    openMenu()
    fireEvent.press(screen.getByLabelText(idMessages.theme.dark))
    expect(screen.getByLabelText(idMessages.signIn.userName).props.value).toBe('operator')
    expect(screen.getByLabelText(idMessages.signIn.password).props.value).toBe(PASSWORD)
  })
  it('keeps the form where it is: the menu is drawn over the screen, not between the fields', () => {
    renderScreen()
    expect(screen.getByTestId('sign-in-submit')).toBeTruthy()
    openMenu()
    expect(screen.getByTestId('sign-in-submit')).toBeTruthy()
    expect(screen.getByTestId('sign-in-close')).toBeTruthy()
  })
})
