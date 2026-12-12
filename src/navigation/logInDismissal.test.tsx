import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import type { ReactNode } from 'react'
import { Pressable, Text } from 'react-native'
import LogInRoute from '../app/log-in'
import type { ApiResult } from '../api/callApi'
import { AuthProvider } from '../auth/AuthProvider'
import type { LogInPresenter, WriteOutcome } from '../auth/authController'
import { NOW, credentials, makeWorld } from '../auth/authTestSupport'
import { createMemoryAdapter, createSessionStore } from '../auth/sessionStore'
import { useAuth } from '../auth/useAuth'

// What the navigation of the log-in screen keeps: the listeners that were added, by event, and whether they were removed.
const listeners = new Map<string, () => void>()
const removeListener = jest.fn()
const mockNavigation = {
  addListener: jest.fn((event: string, listener: () => void) => {
    listeners.set(event, listener)
    return removeListener
  }),
}
jest.mock('expo-router', () => ({ useNavigation: () => mockNavigation }))

// The form itself is not the subject: only what the route does around it.
jest.mock('../screens/LogInScreen/LogInScreen', () => ({ LogInScreen: () => null }))

beforeEach(() => {
  listeners.clear()
  removeListener.mockClear()
  mockNavigation.addListener.mockClear()
})

// The way out of the screen, as the navigation reports it: a back arrow, the Android back button, a swipe down and the back
// button of a browser all arrive as the same event.
function removeScreen() {
  act(() => {
    listeners.get('beforeRemove')?.()
  })
}

function renderRoute(presenter?: LogInPresenter, children?: ReactNode) {
  const world = makeWorld()
  const store = createSessionStore(createMemoryAdapter(), () => NOW)
  const tree = () => (
    <AuthProvider store={store} deps={world.deps} presenter={presenter} now={() => NOW}>
      <LogInRoute />
      {children}
    </AuthProvider>
  )
  const view = render(tree())
  return { world, store, view, tree }
}

// A button that starts a write, as a screen would, so that the log-in is opened by the controller.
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

// Signs in the way the log-in screen does.
function LogInButton() {
  const { logIn } = useAuth()
  return (
    <Pressable onPress={() => void logIn(credentials)}>
      <Text>do log in</Text>
    </Pressable>
  )
}

describe('the log-in route: it listens for the removal of its screen', () => {
  it('listens for the removal and for nothing else', () => {
    renderRoute()
    expect(mockNavigation.addListener).toHaveBeenCalledTimes(1)
    expect([...listeners.keys()]).toEqual(['beforeRemove'])
  })
  it('stops listening when the screen goes away, so that nothing is left behind', () => {
    const { view } = renderRoute()
    expect(removeListener).not.toHaveBeenCalled()
    view.unmount()
    expect(removeListener).toHaveBeenCalledTimes(1)
  })
  it('listens once, however often it renders', () => {
    const { view, tree } = renderRoute()
    view.rerender(tree())
    view.rerender(tree())
    expect(mockNavigation.addListener).toHaveBeenCalledTimes(1)
    expect(removeListener).not.toHaveBeenCalled()
  })
})

describe('the log-in route: the way out cancels the waiting write', () => {
  it('cancels the write that waits for the log-in, and sends nothing, when the screen is removed', async () => {
    const presenter = { open: jest.fn(), close: jest.fn() }
    const outcomes: WriteOutcome[] = []
    const { world } = renderRoute(
      presenter,
      <WriteButton onOutcome={(outcome) => outcomes.push(outcome)} />,
    )
    fireEvent.press(screen.getByText('start write'))
    await waitFor(() => expect(presenter.open).toHaveBeenCalledTimes(1))
    removeScreen()
    await waitFor(() => expect(outcomes).toEqual([{ kind: 'cancelled' }]))
    expect(world.seen.logIn).toHaveLength(0)
    expect(world.seen.write).toHaveLength(0)
  })
  it('does nothing when the screen is removed and nothing is waiting', () => {
    const { world } = renderRoute()
    expect(() => removeScreen()).not.toThrow()
    expect(world.seen.logIn).toHaveLength(0)
    expect(world.seen.write).toHaveLength(0)
  })
})

describe('the log-in route: a log-in does not lose its write', () => {
  it('lets the write go ahead when the screen reports its removal while the modal closes after a log-in', async () => {
    // Closing the modal removes the screen, and the navigation reports it. The presenter here does what the real one does.
    const presenter = {
      open: jest.fn(),
      close: jest.fn(() => {
        removeScreen()
      }),
    }
    const outcomes: WriteOutcome[] = []
    const { store } = renderRoute(
      presenter,
      <>
        <WriteButton onOutcome={(outcome) => outcomes.push(outcome)} />
        <LogInButton />
      </>,
    )
    fireEvent.press(screen.getByText('start write'))
    await waitFor(() => expect(presenter.open).toHaveBeenCalledTimes(1))
    fireEvent.press(screen.getByText('do log in'))
    await waitFor(() =>
      expect(outcomes).toEqual([
        { kind: 'done', result: { ok: true, status: 204, body: undefined } },
      ]),
    )
    expect(presenter.close).toHaveBeenCalledTimes(1)
    expect(await store.load()).not.toBeNull()
  })
})
