import { configure, fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import signInExamples from '../../../api/components/examples/auth.sign-in.json'
import type { ApiClientDeps } from '../../api/callApi'
import { MAX_ATTEMPTS } from '../../api/retryPolicy'
import { problemOf, type ContractExample } from '../../api/testSupport'
import { AuthProvider } from '../../auth/AuthProvider'
import { NOW, makeWorld, type Routes } from '../../auth/authTestSupport'
import { createMemoryAdapter, createSessionStore } from '../../auth/sessionStore'
import { freezeAnimations } from '../../components/animationTestSupport'
import { isBusy, isDisabled, styleOf } from '../../components/componentTestSupport'
import { LanguageToggle } from '../../components/LanguageToggle/LanguageToggle'
import { I18nProvider } from '../../i18n/I18nProvider'
import { format } from '../../i18n/format'
import { LANGUAGE_NAMES, type Language } from '../../i18n/languages'
import { enMessages } from '../../i18n/locales/en'
import { idMessages } from '../../i18n/locales/id'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { layout, lightPalette } from '../../theme/tokens'
import { SignInScreen } from './SignInScreen'

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 24, bottom: 0, left: 0, right: 0 }),
}))

const signIns: Record<string, ContractExample> = signInExamples
const PASSWORD = 'S3cret-pass-for-tests'
const directoryAccount = {
  title: 'Password not resettable',
  status: 409,
  detail: 'The password of this account is kept in the company directory and cannot be reset here.',
  code: 'PASSWORD_NOT_RESETTABLE',
}

// The same waits as the other sign-in tests: the whole suite runs next to many others.
configure({ asyncUtilTimeout: 10000 })
jest.setTimeout(30000)

const animations = freezeAnimations()
beforeEach(() => animations.hold())
afterEach(() => animations.release())

type Options = {
  routes?: Routes
  sleep?: ApiClientDeps['sleep']
  fetchImpl?: ApiClientDeps['fetchImpl']
  // Holds every answer of the fake server until the gate opens.
  gate?: Promise<void>
  initialLanguage?: Language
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
  render(
    <ThemeProvider>
      <I18nProvider initialLanguage={options.initialLanguage}>
        <AuthProvider store={store} deps={deps} now={() => NOW}>
          <LanguageToggle />
          <SignInScreen />
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>,
  )
  return { world }
}

function fillSignIn(messages: typeof idMessages, userName = 'operator', password = PASSWORD) {
  fireEvent.changeText(screen.getByLabelText(messages.signIn.userName), userName)
  fireEvent.changeText(screen.getByLabelText(messages.signIn.password), password)
}

const openPanel = () => fireEvent.press(screen.getByTestId('sign-in-forgot'))
const typeUserName = (value: string) =>
  fireEvent.changeText(screen.getByTestId('forgot-user-name'), value)
const send = () => fireEvent.press(screen.getByTestId('forgot-submit'))

describe('SignInScreen: the forgot-password link', () => {
  it('is under the fields, in Indonesian at first', () => {
    renderScreen()
    expect(screen.getByTestId('sign-in-forgot')).toBeTruthy()
    expect(screen.getByText(idMessages.signIn.forgotLink)).toBeTruthy()
  })

  it('is a button for a screen reader, with the smallest touch target around its text, in the colour of an action', () => {
    renderScreen()
    const link = screen.getByTestId('sign-in-forgot')
    expect(link.props.accessibilityRole).toBe('button')
    // Not as height on the screen: the target reaches past the text through hitSlop.
    expect(styleOf(link).minHeight).toBeUndefined()
    const { lineHeight } = styleOf(screen.getByText(idMessages.signIn.forgotLink))
    expect(Number(lineHeight) + 2 * link.props.hitSlop).toBeGreaterThanOrEqual(
      layout.touchTargetMinimum,
    )
    expect(styleOf(screen.getByText(idMessages.signIn.forgotLink)).color).toBe(lightPalette.primary)
  })

  it('follows the language of the header', () => {
    renderScreen()
    fireEvent.press(screen.getByLabelText(LANGUAGE_NAMES.en))
    expect(screen.getByText(enMessages.signIn.forgotLink)).toBeTruthy()
  })

  it('is off while a sign-in waits for its answer, and on again after it', async () => {
    const { gate, release } = holdAnswer()
    renderScreen({ gate })
    fillSignIn(idMessages)
    fireEvent.press(screen.getByTestId('sign-in-submit'))
    await screen.findByText(idMessages.signIn.submitting)
    expect(isDisabled(screen.getByTestId('sign-in-forgot'))).toBe(true)
    release()
    await waitFor(() => expect(isDisabled(screen.getByTestId('sign-in-forgot'))).toBe(false))
  })

  it('opens the panel in place of the sign-in form, with a user name of its own that is empty', () => {
    renderScreen()
    fireEvent.changeText(screen.getByLabelText(idMessages.signIn.userName), 'operator')
    openPanel()
    expect(screen.getByTestId('forgot-title')).toBeTruthy()
    expect(screen.queryByTestId('sign-in-user-name')).toBeNull()
    expect(screen.queryByTestId('sign-in-submit')).toBeNull()
    expect(screen.queryByTestId('sign-in-forgot')).toBeNull()
    expect(screen.getByTestId('forgot-user-name').props.value).toBe('')
  })

  it('keeps the photo, the name of the app and the card while the panel is open', () => {
    renderScreen()
    openPanel()
    expect(screen.getByTestId('sign-in-photo')).toBeTruthy()
    expect(screen.getByTestId('sign-in-brand')).toBeTruthy()
    expect(screen.getByTestId('sign-in-card')).toBeTruthy()
  })

  it('goes back to the sign-in form, and what was typed there is still there', () => {
    renderScreen()
    fillSignIn(idMessages, 'operator', PASSWORD)
    openPanel()
    fireEvent.press(screen.getByTestId('forgot-back'))
    expect(screen.getByTestId('sign-in-submit')).toBeTruthy()
    expect(screen.queryByTestId('forgot-title')).toBeNull()
    expect(screen.getByLabelText(idMessages.signIn.userName).props.value).toBe('operator')
    expect(screen.getByLabelText(idMessages.signIn.password).props.value).toBe(PASSWORD)
  })

  it('can still sign in after the panel was opened and closed', async () => {
    const { world } = renderScreen()
    openPanel()
    fireEvent.press(screen.getByTestId('forgot-back'))
    fillSignIn(idMessages)
    fireEvent.press(screen.getByTestId('sign-in-submit'))
    await waitFor(() => expect(world.seen.signIn).toHaveLength(1))
    expect(world.seen.forgotPassword).toHaveLength(0)
  })
})

describe('SignInScreen: the forgot-password panel, what is on it', () => {
  it('shows a heading, the explanation, the user name field and the two buttons, in Indonesian at first', () => {
    renderScreen()
    openPanel()
    const title = screen.getByTestId('forgot-title')
    expect(title.props.children).toBe(idMessages.signIn.forgotTitle)
    expect(title.props.accessibilityRole).toBe('header')
    expect(screen.getByTestId('forgot-intro').props.children).toBe(idMessages.signIn.forgotIntro)
    expect(screen.getByLabelText(idMessages.signIn.userName)).toBeTruthy()
    expect(screen.getByText(idMessages.signIn.forgotSubmit)).toBeTruthy()
    expect(screen.getByText(idMessages.signIn.forgotBack)).toBeTruthy()
  })

  it('shows no message at first, and has no password field', () => {
    renderScreen()
    openPanel()
    expect(screen.queryByTestId('forgot-message')).toBeNull()
    expect(screen.queryByTestId('forgot-retrying')).toBeNull()
    expect(screen.queryByLabelText(idMessages.signIn.password)).toBeNull()
  })

  it('starts in English when the language is English', () => {
    renderScreen({ initialLanguage: 'en' })
    openPanel()
    expect(screen.getByTestId('forgot-title').props.children).toBe(enMessages.signIn.forgotTitle)
    expect(screen.getByText(enMessages.signIn.forgotSubmit)).toBeTruthy()
  })

  it('follows the language of the header while it is open, and keeps what was typed', () => {
    renderScreen()
    openPanel()
    typeUserName('operator')
    fireEvent.press(screen.getByLabelText(LANGUAGE_NAMES.en))
    expect(screen.getByTestId('forgot-title').props.children).toBe(enMessages.signIn.forgotTitle)
    expect(screen.getByTestId('forgot-intro').props.children).toBe(enMessages.signIn.forgotIntro)
    expect(screen.getByText(enMessages.signIn.forgotBack)).toBeTruthy()
    expect(screen.getByTestId('forgot-user-name').props.value).toBe('operator')
  })

  it('is drawn in the colours of the theme', () => {
    renderScreen()
    openPanel()
    expect(styleOf(screen.getByTestId('forgot-title')).color).toBe(lightPalette.text)
  })
})

describe('SignInScreen: the forgot-password panel, when it can be sent', () => {
  it('is off until the user name has something, and off for a user name that is only spaces', () => {
    renderScreen()
    openPanel()
    expect(isDisabled(screen.getByTestId('forgot-submit'))).toBe(true)
    typeUserName('   ')
    expect(isDisabled(screen.getByTestId('forgot-submit'))).toBe(true)
    typeUserName('operator')
    expect(isDisabled(screen.getByTestId('forgot-submit'))).toBe(false)
  })

  it('sends nothing when it is pressed while it is off', () => {
    const { world } = renderScreen()
    openPanel()
    send()
    expect(world.seen.forgotPassword).toHaveLength(0)
  })

  it('sends the user name without the spaces around it, and nothing else: no password, no token', async () => {
    const { world } = renderScreen()
    openPanel()
    typeUserName('  operator  ')
    send()
    await waitFor(() => expect(world.seen.forgotPassword).toHaveLength(1))
    const call = world.seen.forgotPassword[0]
    expect(JSON.parse(call?.body ?? '{}')).toEqual({ userName: 'operator' })
    expect(call?.headers.Authorization).toBeUndefined()
    expect(world.seen.signIn).toHaveLength(0)
  })

  it('is sent by the Return key, and only when it can be', async () => {
    const { world } = renderScreen()
    openPanel()
    fireEvent(screen.getByTestId('forgot-user-name'), 'submitEditing')
    expect(world.seen.forgotPassword).toHaveLength(0)
    typeUserName('operator')
    fireEvent(screen.getByTestId('forgot-user-name'), 'submitEditing')
    await waitFor(() => expect(world.seen.forgotPassword).toHaveLength(1))
  })

  it('shows that it is busy while it waits, and a second press sends nothing', async () => {
    const { gate, release } = holdAnswer()
    const { world } = renderScreen({ gate })
    openPanel()
    typeUserName('operator')
    send()
    expect(await screen.findByText(idMessages.signIn.forgotSubmitting)).toBeTruthy()
    expect(isBusy(screen.getByTestId('forgot-submit'))).toBe(true)
    expect(screen.getByTestId('forgot-submit-spinner')).toBeTruthy()
    expect(screen.getByTestId('forgot-user-name').props.editable).toBe(false)
    send()
    release()
    await screen.findByTestId('forgot-message')
    expect(world.seen.forgotPassword).toHaveLength(1)
    expect(isBusy(screen.getByTestId('forgot-submit'))).toBe(false)
  })
})

describe('SignInScreen: the forgot-password panel, the answers', () => {
  it('tells that a link was sent, as a notice that a screen reader announces', async () => {
    renderScreen()
    openPanel()
    typeUserName('operator')
    send()
    const message = await screen.findByTestId('forgot-message')
    expect(message.props.accessibilityLiveRegion).toBe('polite')
    expect(screen.getByText(idMessages.signIn.forgotSent)).toBeTruthy()
    expect(styleOf(message).backgroundColor).toBe(lightPalette.infoContainer)
  })

  it('tells a directory account that its password cannot be reset here, as a notice, after one call', async () => {
    const { world } = renderScreen({
      routes: { forgotPassword: [{ status: 409, body: directoryAccount }] },
    })
    openPanel()
    typeUserName('ldap')
    send()
    const message = await screen.findByTestId('forgot-message')
    expect(screen.getByText(idMessages.errors.PASSWORD_NOT_RESETTABLE)).toBeTruthy()
    expect(styleOf(message).backgroundColor).toBe(lightPalette.infoContainer)
    expect(world.seen.forgotPassword).toHaveLength(1)
  })

  it('tells a locked account to contact the administrator, as an error, after one call', async () => {
    const locked = problemOf(signIns, 'accountLocked')
    const { world } = renderScreen({
      routes: { forgotPassword: [{ status: locked.status, body: locked }] },
    })
    openPanel()
    typeUserName('locked')
    send()
    const message = await screen.findByTestId('forgot-message')
    expect(screen.getByText(idMessages.errors.ACCOUNT_LOCKED)).toBeTruthy()
    expect(styleOf(message).backgroundColor).toBe(lightPalette.errorContainer)
    expect(world.seen.forgotPassword).toHaveLength(1)
  })

  it('shows a server that does not answer as an error, after the retries', async () => {
    const down = problemOf(signIns, 'authProviderUnavailable')
    const { world } = renderScreen({
      routes: { forgotPassword: [{ status: down.status, body: down }] },
    })
    openPanel()
    typeUserName('operator')
    send()
    const message = await screen.findByTestId('forgot-message')
    expect(screen.getByText(idMessages.errors.AUTH_PROVIDER_UNAVAILABLE)).toBeTruthy()
    expect(styleOf(message).backgroundColor).toBe(lightPalette.errorContainer)
    expect(world.seen.forgotPassword).toHaveLength(MAX_ATTEMPTS)
  })

  it('shows the text for a failed connection', async () => {
    const fetchImpl: ApiClientDeps['fetchImpl'] = () =>
      Promise.reject(new TypeError('Network request failed'))
    renderScreen({ fetchImpl })
    openPanel()
    typeUserName('operator')
    send()
    expect(await screen.findByText(idMessages.errors.NETWORK_ERROR)).toBeTruthy()
  })

  it('shows an answer in the language that is chosen at that moment', async () => {
    renderScreen()
    openPanel()
    typeUserName('operator')
    send()
    expect(await screen.findByText(idMessages.signIn.forgotSent)).toBeTruthy()
    fireEvent.press(screen.getByLabelText(LANGUAGE_NAMES.en))
    expect(await screen.findByText(enMessages.signIn.forgotSent)).toBeTruthy()
  })

  it('clears the message when the user name is edited', async () => {
    renderScreen()
    openPanel()
    typeUserName('operator')
    send()
    await screen.findByTestId('forgot-message')
    typeUserName('operator2')
    expect(screen.queryByTestId('forgot-message')).toBeNull()
  })

  it('can be sent again after a failure', async () => {
    const locked = problemOf(signIns, 'accountLocked')
    const { world } = renderScreen({
      routes: {
        forgotPassword: [{ status: locked.status, body: locked }, { status: 202 }],
      },
    })
    openPanel()
    typeUserName('operator')
    send()
    await screen.findByText(idMessages.errors.ACCOUNT_LOCKED)
    expect(isDisabled(screen.getByTestId('forgot-submit'))).toBe(false)
    send()
    await screen.findByText(idMessages.signIn.forgotSent)
    expect(world.seen.forgotPassword).toHaveLength(2)
  })
})

describe('SignInScreen: the forgot-password panel, a call that is tried again', () => {
  it('says that it is trying again, with the numbers, and stops saying it when the call is over', async () => {
    const { gate, release } = holdAnswer()
    const down = problemOf(signIns, 'authProviderUnavailable')
    renderScreen({
      sleep: () => gate,
      routes: { forgotPassword: [{ status: down.status, body: down }, { status: 202 }] },
    })
    openPanel()
    typeUserName('operator')
    send()
    const retrying = format(idMessages.signIn.retrying, { attempt: 2, maxAttempts: MAX_ATTEMPTS })
    expect(await screen.findByText(retrying)).toBeTruthy()
    expect(screen.getByTestId('forgot-retrying').props.accessibilityLiveRegion).toBe('polite')
    release()
    await waitFor(() => expect(screen.queryByTestId('forgot-retrying')).toBeNull())
    expect(await screen.findByText(idMessages.signIn.forgotSent)).toBeTruthy()
  })
})
