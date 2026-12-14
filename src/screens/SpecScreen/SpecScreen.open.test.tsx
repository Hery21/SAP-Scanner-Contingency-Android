import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import { Alert, Vibration } from 'react-native'
import type { PropsWithChildren } from 'react'
import type { ApiResult } from '../../api/callApi'
import { AuthProvider } from '../../auth/AuthProvider'
import { NOW, makeWorld, sessionOf } from '../../auth/authTestSupport'
import { createMemoryAdapter, createSessionStore } from '../../auth/sessionStore'
import { useAuth } from '../../auth/useAuth'
import { freezeAnimations } from '../../components/animationTestSupport'
import { isDisabled } from '../../components/componentTestSupport'
import { I18nProvider } from '../../i18n/I18nProvider'
import { idMessages } from '../../i18n/locales/id'
import type { LoadingDeps } from '../../pulp/loadingController'
import { F, lookup, withOptions } from '../../spec/fields'
import type { ScreenSpec } from '../../spec/types'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { SpecScreen } from './SpecScreen'

// A screen that scans until the operator presses Save.
jest.mock('expo-router', () => ({ useFocusEffect: () => undefined }))
const animations = freezeAnimations()
beforeEach(() => animations.hold())
afterEach(() => animations.release())

const OPEN: ScreenSpec = {
  id: 'test.open',
  title: { en: 'Open', id: 'Open' },
  fields: [F.whCode, withOptions(F.plant, ['5200'])],
  scanList: {
    mode: 'scan',
    input: { id: 'batch', label: { en: 'Batch', id: 'Batch' }, lookup: lookup.batchByPlant },
  },
  post: {
    path: '/api/mobile/pulp/loadings',
    loadingType: 8,
    docPrefix: 'SR',
    success: { en: 'Done {docId}', id: 'Selesai {docId}' },
  },
}

type Button = { text?: string; onPress?: () => void }
let buttons: Button[] = []
let alerts = 0
beforeEach(() => {
  buttons = []
  alerts = 0
  jest.spyOn(Alert, 'alert').mockImplementation((_title, _message, given) => {
    alerts += 1
    buttons = (given ?? []) as Button[]
  })
})
afterEach(() => jest.restoreAllMocks())
const press = (text: string) =>
  act(async () => buttons.find((button) => button.text === text)?.onPress?.())

const ok = (body: unknown): ApiResult => ({ ok: true, status: 200, body })

function WhenSignedIn({ children }: PropsWithChildren) {
  const { session } = useAuth()
  return session === null ? null : children
}
async function openScan(valid = true) {
  const deps: LoadingDeps = {
    check: jest.fn(async () => ok({ valid })),
    loadGrades: async () => ok({ items: [] }),
    post: jest.fn(async () => ok({ docId: 'SR1', postedAt: '2026-11-17T09:12:30.000Z' })),
    makeKey: () => 'key-1',
  }
  const store = createSessionStore(createMemoryAdapter(), () => NOW)
  await store.save(sessionOf('token-1'))
  render(
    <ThemeProvider>
      <I18nProvider>
        <AuthProvider store={store} deps={makeWorld().deps} now={() => NOW}>
          <WhenSignedIn>
            <SpecScreen spec={OPEN} deps={deps} />
          </WhenSignedIn>
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>,
  )
  fireEvent.press(await screen.findByTestId('spec-next'))
  return deps
}
async function scan(code: string) {
  const input = screen.getByTestId('scan-input')
  fireEvent.changeText(input, code)
  await act(async () => fireEvent(input, 'submitEditing'))
}

describe('SpecScreen: scan until Save', () => {
  it('counts the batches, with no segments', async () => {
    await openScan()
    expect(screen.queryByTestId('spec-segments')).toBeNull()
    await scan('B001')
    await scan('B002')
    await waitFor(() => expect(screen.getByTestId('spec-count').props.children).toBe(2))
    expect(screen.getByTestId('spec-progress').props.accessibilityLabel).toBe('2 dipindai')
  })
  it('cannot be saved with nothing scanned', async () => {
    await openScan()
    expect(isDisabled(screen.getByTestId('spec-save'))).toBe(true)
  })
  it('asks before it saves, and Cancel keeps the batches', async () => {
    const deps = await openScan()
    await scan('B001')
    await waitFor(() => expect(isDisabled(screen.getByTestId('spec-save'))).toBe(false))
    fireEvent.press(screen.getByTestId('spec-save'))
    await waitFor(() => expect(alerts).toBe(1))
    await press(idMessages.form.cancel)
    expect(deps.post).not.toHaveBeenCalled()
    expect(screen.getByText('B001')).toBeTruthy()
    fireEvent.press(screen.getByTestId('spec-save'))
    await waitFor(() => expect(alerts).toBe(2))
    await press(idMessages.form.saveButton)
    await waitFor(() => expect(deps.post).toHaveBeenCalledTimes(1))
  })
  it('takes no scan while it is asking', async () => {
    const deps = await openScan()
    await scan('B001')
    fireEvent.press(screen.getByTestId('spec-save'))
    await scan('B002')
    expect(screen.queryByText('B002')).toBeNull()
    expect(deps.check).toHaveBeenCalledTimes(1)
  })
})

describe('SpecScreen: a result that is felt', () => {
  it('vibrates twice quickly for a document, and once', async () => {
    const buzz = jest.spyOn(Vibration, 'vibrate').mockImplementation(() => undefined)
    buzz.mockClear()
    await openScan()
    await scan('B001')
    fireEvent.press(screen.getByTestId('spec-save'))
    await waitFor(() => expect(alerts).toBe(1))
    await press(idMessages.form.saveButton)
    await screen.findByTestId('spec-notice')
    expect(buzz.mock.calls).toEqual([[[0, 80, 80, 80]]])
  })
  it('vibrates long for a batch that is refused', async () => {
    const buzz = jest.spyOn(Vibration, 'vibrate').mockImplementation(() => undefined)
    buzz.mockClear()
    await openScan(false)
    await scan('B001')
    await screen.findByTestId('spec-notice')
    expect(buzz.mock.calls).toEqual([[600]])
  })
})
