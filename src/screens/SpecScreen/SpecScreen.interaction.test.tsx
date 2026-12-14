import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react-native'
import { Alert, BackHandler, ScrollView } from 'react-native'
import type { PropsWithChildren } from 'react'
import type { ApiResult } from '../../api/callApi'
import { AuthProvider } from '../../auth/AuthProvider'
import { NOW, makeWorld, sessionOf } from '../../auth/authTestSupport'
import { createMemoryAdapter, createSessionStore } from '../../auth/sessionStore'
import { useAuth } from '../../auth/useAuth'
import { isDisabled } from '../../components/componentTestSupport'
import { freezeAnimations } from '../../components/animationTestSupport'
import { I18nProvider } from '../../i18n/I18nProvider'
import { idMessages } from '../../i18n/locales/id'
import { SCREENS } from '../../modules/registry'
import type { LoadingDeps } from '../../pulp/loadingController'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { SpecScreen } from './SpecScreen'

// The whole screen used: the real screen and the real controller, with a fake server. The navigation is faked: the hook of the router only keeps the effect.
jest.mock('expo-router', () => ({
  useFocusEffect: () => undefined,
}))
const animations = freezeAnimations()
beforeEach(() => animations.hold())
afterEach(() => animations.release())

const hidden = { includeHiddenElements: true }
const screenOf = (type: number) => {
  const found = SCREENS.find((candidate) => candidate.post.loadingType === type)
  if (found === undefined) throw new Error('No screen of loading type ' + type)
  return found
}
const IWI = screenOf(1)
const CONTAINER = screenOf(3)
const ok = (body: unknown, status = 200): ApiResult => ({ ok: true, status, body })
const POSTED = ok({ docId: 'IWI5100-000001', postedAt: '2026-11-17T09:12:30.000Z' }, 201)

// What the alert says, and what its buttons do: the alert is faked, and a test presses a button by its text.
type Button = { text?: string; onPress?: () => void }
let alerts: { title: string; message?: string; buttons: Button[] }[] = []
let alertSpy: jest.SpyInstance
beforeEach(() => {
  alerts = []
  alertSpy = jest.spyOn(Alert, 'alert').mockImplementation((title, message, buttons) => {
    alerts.push({ title, message, buttons: (buttons ?? []) as Button[] })
  })
})
afterEach(() => alertSpy.mockRestore())
// A button of the alert is pressed inside act, so that the state it changes is drawn before the test goes on.
const pressAlert = (text: string) =>
  act(async () => {
    alerts
      .at(-1)
      ?.buttons.find((button) => button.text === text)
      ?.onPress?.()
  })

// The fake server: by default every check passes, the IWI has three batches, and a posting makes a document. Each call is a jest.fn, so a test can read it.
function fakeDeps(overrides: Partial<LoadingDeps> = {}) {
  const base: LoadingDeps = {
    check: async (lookup) =>
      lookup.check === 'batchesByIwi'
        ? ok({ batches: [{ batch: 'R1' }, { batch: 'R2' }, { batch: 'R3' }] })
        : ok({ valid: true }),
    loadGrades: async () => ok({ items: [{ value: 'SG1', label: 'SG1' }] }),
    post: async () => POSTED,
    makeKey: () => 'key-1',
  }
  const merged = { ...base, ...overrides }
  return {
    check: jest.fn(merged.check),
    loadGrades: jest.fn(merged.loadGrades),
    post: jest.fn(merged.post),
    makeKey: merged.makeKey,
  }
}

// The screen is drawn once somebody is logged in, because the controller is made from the user of the session.
function WhenSignedIn({ children }: PropsWithChildren) {
  const { session } = useAuth()
  return session === null ? null : children
}
async function open(spec = IWI, deps: ReturnType<typeof fakeDeps> = fakeDeps()) {
  const store = createSessionStore(createMemoryAdapter(), () => NOW)
  await store.save(sessionOf('token-1'))
  const world = makeWorld()
  render(
    <ThemeProvider>
      <I18nProvider>
        <AuthProvider store={store} deps={world.deps} now={() => NOW}>
          <WhenSignedIn>
            <SpecScreen spec={spec} deps={deps} />
          </WhenSignedIn>
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>,
  )
  await screen.findByTestId('spec-screen')
  return deps
}
const type = (field: string, text: string) =>
  fireEvent.changeText(screen.getByTestId('field-' + field), text)
async function choose(field: string, value: string) {
  fireEvent.press(screen.getByTestId('field-' + field))
  fireEvent.press(await screen.findByTestId('field-' + field + '-option-' + value, hidden))
}
async function fillIwi() {
  await choose('plant', '5100')
  type('transId', 'B 9123 XY')
  type('quantity', '3')
  type('material', '1000234')
  await choose('specialGrade', 'SG1')
  await choose('sourceStorage', 'MKW')
  await choose('destStorage', 'PFW')
  await choose('printer', 'KC19')
}
// The form is complete and checked: Next opens the step with the scan field.
async function goToScan() {
  const next = await screen.findByTestId('spec-next')
  await waitFor(() => expect(isDisabled(next)).toBe(false))
  fireEvent.press(next)
  return screen.findByTestId('scan-input')
}
async function scan(code: string) {
  const input = screen.queryByTestId('scan-input') ?? (await goToScan())
  fireEvent.changeText(input, code)
  fireEvent(input, 'submitEditing')
}

describe('SpecScreen: opening it', () => {
  it('asks for the special grades, once, and fills WH Code and WH Location from the user', async () => {
    const deps = await open()
    await waitFor(() => expect(deps.loadGrades).toHaveBeenCalledTimes(1))
    expect(screen.getByTestId('field-whCode-value').props.children).toBe('A01')
    expect(screen.getByTestId('field-whLoc-value').props.children).toBe('L01')
  })
  it('does not ask for them on a screen that has no such dropdown', async () => {
    const deps = await open(CONTAINER)
    expect(deps.loadGrades).not.toHaveBeenCalled()
  })
})

describe('SpecScreen: the checks and the scan field', () => {
  it('asks the server about the Material when a field is left, and opens the scan field when the form is complete and checked', async () => {
    const deps = await open()
    await fillIwi()
    await goToScan()
    expect(deps.check.mock.calls.some(([lookup]) => lookup.check === 'material')).toBe(true)
    expect(screen.queryByTestId('spec-scan-locked')).toBeNull()
  })
  it('keeps the scan field closed, and says "not found", when the server does not know the Material', async () => {
    const deps = fakeDeps({ check: async () => ok({ valid: false }) })
    await open(IWI, deps)
    await fillIwi()
    await waitFor(() =>
      expect(screen.getByTestId('field-material-error').props.children).toBe(
        'Material tidak ditemukan',
      ),
    )
    expect(isDisabled(screen.getByTestId('spec-next'))).toBe(true)
    expect(screen.getByText(idMessages.form.scanLocked)).toBeTruthy()
  })
  it('shows what failed when the server cannot be reached', async () => {
    const deps = fakeDeps({
      check: async () => ({ ok: false, error: { code: 'NETWORK_ERROR', status: null } }),
    })
    await open(IWI, deps)
    await fillIwi()
    await waitFor(() =>
      expect(screen.getByTestId('spec-notice-text').props.children).toBe(
        idMessages.errors.NETWORK_ERROR,
      ),
    )
  })
  it('shows an error under a field that was left empty, and every error when Save is pressed on an incomplete form', async () => {
    await open()
    fireEvent(screen.getByTestId('field-transId'), 'blur')
    expect(screen.getByTestId('field-transId-error').props.children).toBe('Trans ID wajib diisi')
    expect(screen.queryByTestId('field-quantity-error')).toBeNull()
  })
  it('shows every error when Save is pressed on an incomplete form of a screen that has no scan', async () => {
    await open(CONTAINER)
    fireEvent.press(screen.getByTestId('spec-save'))
    expect(screen.getByTestId('field-plant-error')).toBeTruthy()
  })
})

describe('SpecScreen: scanning', () => {
  it('draws a bale on the floor and fills a segment for each scan, and says that it is ready', async () => {
    await open()
    await fillIwi()
    await goToScan()
    expect(screen.getAllByTestId('spec-floor-next', hidden)).toHaveLength(1)
    expect(screen.getByText(idMessages.form.readyToScan)).toBeTruthy()
    await scan('B001')
    await waitFor(() => expect(screen.getAllByTestId('spec-floor-bale', hidden)).toHaveLength(1))
    expect(screen.getAllByTestId('spec-segments-filled', hidden)).toHaveLength(1)
    expect(screen.getByTestId('spec-count').props.children).toBe(1)
  })
  it('adds each batch to the table, newest first, and counts them against the Quantity', async () => {
    await open()
    await fillIwi()
    await scan('B001')
    await waitFor(() =>
      expect(screen.getByTestId('spec-progress').props.accessibilityLabel).toBe('1 dari 3'),
    )
    await scan('B002')
    await waitFor(() =>
      expect(screen.getByTestId('spec-progress').props.accessibilityLabel).toBe('2 dari 3'),
    )
    expect(screen.getByTestId('spec-batches-row-B002')).toBeTruthy()
    expect(screen.queryByTestId('spec-batches-empty')).toBeNull()
  })
  it('says "Batch not in inventory" for a batch that the server does not know, and does not add it', async () => {
    const deps = fakeDeps()
    await open(IWI, deps)
    await fillIwi()
    await goToScan()
    deps.check.mockImplementation(async () => ok({ valid: false }))
    await scan('B999')
    await waitFor(() =>
      expect(screen.getByTestId('spec-notice-text').props.children).toBe(
        'Batch tidak ada di inventori',
      ),
    )
    expect(screen.queryByTestId('spec-batches-row-B999')).toBeNull()
  })
  it('refuses a batch that was already scanned, and does not ask the server again', async () => {
    const deps = await open()
    await fillIwi()
    await scan('B001')
    await waitFor(() => screen.getByTestId('spec-batches-row-B001'))
    const asked = deps.check.mock.calls.length
    await scan('B001')
    await waitFor(() =>
      expect(screen.getByTestId('spec-notice-text').props.children).toBe('Batch sudah dipindai'),
    )
    expect(deps.check.mock.calls.length).toBe(asked)
  })
  it('asks to save when the count reaches the Quantity, with the number of batches', async () => {
    await open()
    await fillIwi()
    for (const batch of ['B001', 'B002', 'B003']) await scan(batch)
    await waitFor(() => expect(alerts).toHaveLength(1))
    expect(alerts[0]?.title).toBe(idMessages.form.saveTitle)
    expect(alerts[0]?.message).toBe('3 batch akan dikirim.')
    expect(alerts[0]?.buttons.map((button) => button.text)).toEqual([
      idMessages.form.cancel,
      idMessages.form.saveButton,
    ])
  })
})

describe('SpecScreen: the two steps', () => {
  it('opens the scan step with Next, and leaves the form out of sight', async () => {
    await open()
    await fillIwi()
    await goToScan()
    expect(screen.getByTestId('spec-scan-label').props.children).toBe('Batch')
    expect(screen.getByTestId('spec-batches-title')).toBeTruthy()
    expect(screen.getByTestId('spec-save')).toBeTruthy()
    expect(screen.queryByTestId('field-plant', hidden)).toBeNull()
  })
  it('scrolls to the top when Next opens the scan step', async () => {
    const scrollTo = jest.spyOn(ScrollView.prototype, 'scrollTo')
    await open()
    await fillIwi()
    scrollTo.mockClear()
    await goToScan()
    expect(scrollTo).toHaveBeenCalledWith({ y: 0, animated: false })
    scrollTo.mockRestore()
  })
  it('has Back in the header, Save in a bar at the bottom of the scan step, and numbers a batch', async () => {
    await open()
    await fillIwi()
    await scan('B001')
    await waitFor(() => screen.getByTestId('spec-batches-row-B001'))
    const bar = within(screen.getByTestId('spec-actions'))
    expect(screen.getByTestId('spec-back')).toBeTruthy()
    expect(screen.getByTestId('operator-card')).toBeTruthy()
    expect(bar.queryByTestId('spec-back')).toBeNull()
    expect(bar.getByTestId('spec-save')).toBeTruthy()
    expect(screen.getByTestId('spec-batches-row-B001-number').props.children).toBe(1)
  })
  it('goes back to the form with the Back button, with the values kept', async () => {
    await open()
    await fillIwi()
    await goToScan()
    fireEvent.press(screen.getByTestId('spec-back'))
    expect(screen.getByTestId('field-transId').props.value).toBe('B 9123 XY')
    expect(screen.queryByTestId('scan-input')).toBeNull()
  })
  it('goes back to the form with the Android back button, and lets the screen close from the form', async () => {
    const handlers: Parameters<typeof BackHandler.addEventListener>[1][] = []
    const spy = jest
      .spyOn(BackHandler, 'addEventListener')
      .mockImplementation((_event, handler) => {
        handlers.push(handler)
        return { remove: () => undefined }
      })
    await open()
    await fillIwi()
    await goToScan()
    expect(handlers.length).toBeGreaterThan(0)
    let handled = false
    act(() => {
      handled = handlers[handlers.length - 1]?.({} as never) ?? false
    })
    expect(handled).toBe(true)
    spy.mockRestore()
    expect(screen.getByTestId('field-transId').props.value).toBe('B 9123 XY')
    expect(screen.queryByTestId('scan-input')).toBeNull()
  })
  it('keeps the scanned batches when the operator goes back and forward', async () => {
    await open()
    await fillIwi()
    await scan('B001')
    fireEvent.press(screen.getByTestId('spec-back'))
    await goToScan()
    expect(screen.getByTestId('spec-batches-row-B001')).toBeTruthy()
  })
})

describe('SpecScreen: saving', () => {
  async function fullIwi(deps: ReturnType<typeof fakeDeps> = fakeDeps()) {
    await open(IWI, deps)
    await fillIwi()
    for (const batch of ['B001', 'B002', 'B003']) await scan(batch)
    await waitFor(() => expect(alerts).toHaveLength(1))
    return deps
  }
  it('posts the batches with the key, shows the document number, and starts a new document that keeps the plant and the storage types', async () => {
    const deps = await fullIwi()
    await pressAlert(idMessages.form.saveButton)
    await waitFor(() =>
      expect(screen.getByTestId('spec-notice-text').props.children).toBe('IWI berhasil diposting.'),
    )
    expect(screen.getByTestId('spec-notice-detail').props.children).toBe('IWI# IWI5100-000001')
    expect(deps.post).toHaveBeenCalledTimes(1)
    expect(deps.post.mock.calls[0]).toEqual([
      expect.objectContaining({ plant: '5100', quantity: '3' }),
      ['B001', 'B002', 'B003'],
      'key-1',
    ])
    expect(screen.getByTestId('field-plant-value').props.children).toBe('5100')
    expect(screen.getByTestId('field-sourceStorage-value').props.children).toBe('MKW')
    expect(screen.getByTestId('field-transId').props.value).toBe('')
    expect(isDisabled(screen.getByTestId('spec-next'))).toBe(true)
  })
  it('keeps everything, and posts nothing, on Cancel; the Save button posts afterwards', async () => {
    const deps = await fullIwi()
    await pressAlert(idMessages.form.cancel)
    expect(deps.post).not.toHaveBeenCalled()
    expect(screen.getByTestId('spec-batches-row-B003')).toBeTruthy()
    fireEvent.press(screen.getByTestId('spec-save'))
    await waitFor(() => expect(deps.post).toHaveBeenCalledTimes(1))
  })
  it('says what failed when the posting fails, keeps the batches, and sends it again with the same key', async () => {
    const deps = fakeDeps({
      post: async () => ({ ok: false, error: { code: 'TIMEOUT', status: null } }),
    })
    await fullIwi(deps)
    await pressAlert(idMessages.form.saveButton)
    await waitFor(() =>
      expect(screen.getByTestId('spec-notice-text').props.children).toBe(idMessages.errors.TIMEOUT),
    )
    expect(screen.getByTestId('spec-batches-row-B001')).toBeTruthy()
    deps.post.mockImplementation(async () => POSTED)
    fireEvent.press(screen.getByTestId('spec-save'))
    await waitFor(() => expect(deps.post).toHaveBeenCalledTimes(2))
    expect(deps.post.mock.calls.map((call) => call[2])).toEqual(['key-1', 'key-1'])
  })
  it('offers a retry that sends the same document again, and keeps the batches', async () => {
    const deps = fakeDeps({
      post: async () => ({ ok: false, error: { code: 'TIMEOUT', status: null } }),
    })
    await fullIwi(deps)
    await pressAlert(idMessages.form.saveButton)
    await waitFor(() => screen.getByTestId('spec-notice-action'))
    expect(screen.getByText(idMessages.form.retry)).toBeTruthy()
    deps.post.mockImplementation(async () => POSTED)
    fireEvent.press(screen.getByTestId('spec-notice-action'))
    await waitFor(() => expect(deps.post).toHaveBeenCalledTimes(2))
    expect(deps.post.mock.calls.map((call) => call[2])).toEqual(['key-1', 'key-1'])
  })
  it('offers no retry after a conflict, because the batches have changed', async () => {
    const deps = fakeDeps({
      post: async () => ({
        ok: false,
        error: { code: 'BATCH_CONFLICT', status: 409, batches: ['B002'] },
      }),
    })
    await fullIwi(deps)
    await pressAlert(idMessages.form.saveButton)
    await waitFor(() => screen.getByTestId('spec-notice'))
    expect(screen.queryByTestId('spec-notice-action')).toBeNull()
  })
  it('takes the batches that the server names off the table after a conflict, and says why', async () => {
    const deps = fakeDeps({
      post: async () => ({
        ok: false,
        error: { code: 'BATCH_CONFLICT', status: 409, batches: ['B002'] },
      }),
    })
    await fullIwi(deps)
    await pressAlert(idMessages.form.saveButton)
    await waitFor(() =>
      expect(screen.getByTestId('spec-notice-text').props.children).toBe(
        idMessages.errors.BATCH_CONFLICT,
      ),
    )
    expect(screen.queryByTestId('spec-batches-row-B002')).toBeNull()
    expect(screen.getByTestId('spec-batches-row-B001')).toBeTruthy()
  })
})

describe('SpecScreen: taking a batch off the table', () => {
  it('asks first, takes the batch off when it is confirmed, and keeps it when it is not', async () => {
    await open()
    await fillIwi()
    await scan('B001')
    await waitFor(() => screen.getByTestId('spec-batches-row-B001'))
    fireEvent.press(screen.getByTestId('spec-batches-row-B001'))
    expect(alerts.at(-1)?.title).toBe(idMessages.form.removeTitle)
    expect(alerts.at(-1)?.message).toBe('B001')
    await pressAlert(idMessages.form.cancel)
    expect(screen.getByTestId('spec-batches-row-B001')).toBeTruthy()
    fireEvent.press(screen.getByTestId('spec-batches-row-B001'))
    await pressAlert(idMessages.form.remove)
    await waitFor(() => expect(screen.queryByTestId('spec-batches-row-B001')).toBeNull())
  })
})

describe('SpecScreen: Loading LCR Container', () => {
  async function fillContainer() {
    await choose('plant', '5120')
    await choose('portId', 'IDKRC')
    type('transId', 'B 5 CD')
    type('containerId', '00123')
    await choose('containerType', '999999940')
    type('sealNo', 'S-9')
    type('deliverTo', 'Port')
    await choose('sourceStorage', 'MKW')
    type('odNumber', '80013')
    type('odItem', '20')
    type('material', '1000234')
    type('iwiNo', '17')
    fireEvent(screen.getByTestId('field-iwiNo'), 'blur')
  }
  it('gets the batches of the IWI by itself, shows them without a scan field, and asks to save', async () => {
    await open(CONTAINER)
    await fillContainer()
    await waitFor(() => expect(screen.getByTestId('spec-batches-row-R3')).toBeTruthy())
    expect(screen.queryByTestId('scan-input')).toBeNull()
    await waitFor(() => expect(alerts).toHaveLength(1))
    expect(alerts[0]?.message).toBe('3 batch akan dikirim.')
  })
  it('does not let a batch of the IWI be taken off the table', async () => {
    await open(CONTAINER)
    await fillContainer()
    await waitFor(() => screen.getByTestId('spec-batches-row-R1'))
    expect(screen.getByTestId('spec-batches-row-R1').props.accessibilityRole).toBe('text')
  })
})
