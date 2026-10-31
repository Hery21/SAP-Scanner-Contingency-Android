import { createAuthController, type SignInPresenter } from './authController'
import {
  HOUR_MS,
  NOW,
  credentials,
  flush,
  forbiddenBody,
  invalidCredentialsBody,
  makePresenter,
  makeWorld,
  sessionOf,
  signInBody,
  tokenExpiredBody,
  validationErrorBody,
  writeCall,
  type Routes,
} from './authTestSupport'
import type { Session } from './parseSignInResponse'
import { createMemoryAdapter, createSessionStore, type SessionStore } from './sessionStore'

const SAVED = { kind: 'done', result: { ok: true, status: 200, body: { saved: true } } }
const CANCELLED = { kind: 'cancelled' }
const REFUSED = { ok: false, error: { code: 'TOKEN_EXPIRED', status: 401 } }

type Options = {
  stored?: Session
  routes?: Routes
  events?: string[]
  // undefined: a presenter that notes open and close in events. null: no presenter at all.
  presenter?: SignInPresenter | null
  store?: SessionStore
}

async function setup(options: Options = {}) {
  const events = options.events ?? []
  const world = makeWorld(options.routes)
  const store = options.store ?? createSessionStore(createMemoryAdapter(), () => NOW)
  if (options.stored) await store.save(options.stored)
  const clock = { now: NOW }
  const presenter =
    options.presenter === null ? undefined : (options.presenter ?? makePresenter(events))
  const controller = createAuthController({
    store,
    deps: world.deps,
    presenter,
    now: () => clock.now,
  })
  return { controller, events, world, store, clock, call: writeCall(world, events) }
}

describe('auth controller: restoring the stored session', () => {
  it('starts unknown, with no session', async () => {
    const { controller } = await setup()
    expect(controller.getState()).toEqual({ status: 'unknown', session: null })
  })

  it('is signed out when nothing is stored', async () => {
    const { controller } = await setup()
    await controller.restore()
    expect(controller.getState()).toEqual({ status: 'signedOut', session: null })
  })

  it('is signed in with the stored session', async () => {
    const stored = sessionOf('token-old')
    const { controller } = await setup({ stored })
    await controller.restore()
    expect(controller.getState()).toEqual({ status: 'signedIn', session: stored })
  })

  it('is signed out when the stored session has expired', async () => {
    const { controller } = await setup({ stored: sessionOf('token-old', -HOUR_MS) })
    await controller.restore()
    expect(controller.getState().status).toBe('signedOut')
  })

  it('reads the store once, however often it is asked', async () => {
    const { controller, store } = await setup({ stored: sessionOf('token-old') })
    const load = jest.spyOn(store, 'load')
    await Promise.all([controller.restore(), controller.restore()])
    await controller.restore()
    expect(load).toHaveBeenCalledTimes(1)
  })

  it('does not overwrite a sign-in that finished while the store was still loading', async () => {
    const base = createSessionStore(createMemoryAdapter(), () => NOW)
    const slow: SessionStore = {
      ...base,
      load: async () => {
        await flush()
        await flush()
        return sessionOf('token-old')
      },
    }
    const { controller } = await setup({ store: slow })
    const restored = controller.restore()
    await controller.signIn(credentials)
    await restored
    expect(controller.getState().session?.accessToken).toBe('token-new')
  })

  it('stays unknown while the store has not answered', async () => {
    const never: SessionStore = {
      load: () => new Promise<Session | null>(() => undefined),
      save: () => Promise.resolve(true),
      clear: () => Promise.resolve(true),
    }
    const { controller } = await setup({ store: never })
    void controller.restore()
    await flush()
    expect(controller.getState().status).toBe('unknown')
  })
})

describe('auth controller: listeners', () => {
  it('tells a listener about each change, and stops after it unsubscribes', async () => {
    const { controller } = await setup()
    const listener = jest.fn()
    const unsubscribe = controller.subscribe(listener)
    await controller.restore()
    expect(listener).toHaveBeenCalledTimes(1)
    unsubscribe()
    await controller.signIn(credentials)
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('returns the same state object until something changes', async () => {
    const { controller } = await setup()
    expect(controller.getState()).toBe(controller.getState())
    await controller.restore()
    expect(controller.getState()).toBe(controller.getState())
  })
})

describe('auth controller: signing in', () => {
  it('signs in, keeps the session in memory and in the store', async () => {
    const { controller, store } = await setup()
    await controller.restore()
    const outcome = await controller.signIn(credentials)
    expect(outcome.ok).toBe(true)
    expect(controller.getState()).toEqual({ status: 'signedIn', session: sessionOf('token-new') })
    expect(await store.load()).toEqual(sessionOf('token-new'))
  })

  it('reports a failed sign-in with its code, and changes nothing', async () => {
    const { controller, store } = await setup({
      routes: { signIn: [{ status: 401, body: invalidCredentialsBody() }] },
    })
    await controller.restore()
    const outcome = await controller.signIn(credentials)
    expect(outcome).toEqual({ ok: false, error: { code: 'INVALID_CREDENTIALS', status: 401 } })
    expect(controller.getState()).toEqual({ status: 'signedOut', session: null })
    expect(await store.load()).toBeNull()
  })

  it('stays signed in for this run when the session cannot be saved', async () => {
    const base = createSessionStore(createMemoryAdapter(), () => NOW)
    const { controller } = await setup({ store: { ...base, save: () => Promise.resolve(false) } })
    const outcome = await controller.signIn(credentials)
    expect(outcome.ok).toBe(true)
    expect(controller.getState().status).toBe('signedIn')
  })

  it('makes one call when it is asked twice at once, so that a double tap counts once towards a lockout', async () => {
    const { controller, world } = await setup()
    const first = controller.signIn(credentials)
    const second = controller.signIn(credentials)
    expect(second).toBe(first)
    await first
    expect(world.seen.signIn).toHaveLength(1)
  })

  it('makes a new call once the earlier one has finished', async () => {
    const { controller, world } = await setup()
    await controller.signIn(credentials)
    await controller.signIn(credentials)
    expect(world.seen.signIn).toHaveLength(2)
  })

  it('never keeps the password', async () => {
    const { controller } = await setup()
    await controller.signIn(credentials)
    expect(JSON.stringify(controller.getState())).not.toContain(credentials.password)
  })
})

describe('auth controller: signing out', () => {
  it('signs out here first, then tells the server with the token', async () => {
    const { controller, store, world } = await setup({ stored: sessionOf('token-old') })
    await controller.restore()
    await controller.signOut()
    expect(controller.getState()).toEqual({ status: 'signedOut', session: null })
    expect(await store.load()).toBeNull()
    await flush()
    expect(world.seen.signOut).toHaveLength(1)
    expect(world.seen.signOut[0]?.headers.Authorization).toBe('Bearer token-old')
  })

  it('is signed out here even when the server cannot be reached, and does not throw', async () => {
    const { controller, store } = await setup({
      stored: sessionOf('token-old'),
      routes: { signOut: [{ status: 500, body: undefined }] },
    })
    await controller.restore()
    await expect(controller.signOut()).resolves.toBeUndefined()
    expect(controller.getState().status).toBe('signedOut')
    expect(await store.load()).toBeNull()
    await flush()
  })

  it('makes no server call when nobody is signed in', async () => {
    const { controller, world } = await setup()
    await controller.signOut()
    await flush()
    expect(world.seen.signOut).toHaveLength(0)
  })

  it('still tells the server about a stored session that was not loaded yet', async () => {
    const { controller, world } = await setup({ stored: sessionOf('token-old') })
    await controller.signOut()
    await flush()
    expect(world.seen.signOut[0]?.headers.Authorization).toBe('Bearer token-old')
  })
})

describe('auth controller: a write when the user is signed in', () => {
  it('makes the call once with the stored token, and opens no modal', async () => {
    const { controller, events, world, call } = await setup({ stored: sessionOf('token-old') })
    expect(await controller.runWrite(call)).toEqual(SAVED)
    expect(events).toEqual(['write token-old'])
    expect(world.seen.write[0]?.headers.Authorization).toBe('Bearer token-old')
  })

  it('reports a 403 as it is: once, with no modal, and the user stays signed in', async () => {
    const { controller, events, world, call } = await setup({
      stored: sessionOf('token-old'),
      routes: { write: [{ status: 403, body: forbiddenBody() }] },
    })
    const outcome = await controller.runWrite(call)
    expect(outcome).toEqual({
      kind: 'done',
      result: { ok: false, error: { code: 'FORBIDDEN', status: 403 } },
    })
    expect(events).toEqual(['write token-old'])
    expect(world.seen.write).toHaveLength(1)
    expect(controller.getState().status).toBe('signedIn')
  })

  it('reports another client error as it is: once, with no modal', async () => {
    const { controller, events, call } = await setup({
      stored: sessionOf('token-old'),
      routes: { write: [{ status: 400, body: validationErrorBody() }] },
    })
    const outcome = await controller.runWrite(call)
    expect(outcome).toEqual({
      kind: 'done',
      result: { ok: false, error: { code: 'VALIDATION_ERROR', status: 400 } },
    })
    expect(events).toEqual(['write token-old'])
  })
})

describe('auth controller: a write when nobody is signed in', () => {
  it('opens the modal first and sends nothing', async () => {
    const { controller, events, world, call } = await setup()
    const running = controller.runWrite(call)
    await flush()
    expect(events).toEqual(['open'])
    expect(world.seen.write).toHaveLength(0)
    controller.cancelSignIn()
    await running
  })

  it('closes the modal after the sign-in and only then makes the call, once, with the new token', async () => {
    const { controller, events, world, call } = await setup()
    const running = controller.runWrite(call)
    await flush()
    await controller.signIn(credentials)
    expect(await running).toEqual(SAVED)
    expect(events).toEqual(['open', 'close', 'write token-new'])
    expect(world.seen.write).toHaveLength(1)
  })

  it('waits until the modal has finished closing before it makes the call', async () => {
    const events: string[] = []
    const presenter: SignInPresenter = {
      open: () => {
        events.push('open')
      },
      close: async () => {
        events.push('closing')
        await flush()
        events.push('closed')
      },
    }
    const { controller, call } = await setup({ events, presenter })
    const running = controller.runWrite(call)
    await flush()
    await controller.signIn(credentials)
    await running
    expect(events).toEqual(['open', 'closing', 'closed', 'write token-new'])
  })

  it('is cancelled, with nothing sent, when the user closes the modal', async () => {
    const { controller, events, world, call } = await setup()
    const running = controller.runWrite(call)
    await flush()
    controller.cancelSignIn()
    expect(await running).toEqual(CANCELLED)
    expect(events).toEqual(['open'])
    expect(world.seen.write).toHaveLength(0)
  })

  it('keeps the modal open and the write waiting after a wrong password, and finishes after a right one', async () => {
    const { controller, events, call } = await setup({
      routes: {
        signIn: [
          { status: 401, body: invalidCredentialsBody() },
          { status: 200, body: signInBody('token-new') },
        ],
      },
    })
    const running = controller.runWrite(call)
    await flush()
    const wrong = await controller.signIn(credentials)
    expect(wrong).toEqual({ ok: false, error: { code: 'INVALID_CREDENTIALS', status: 401 } })
    expect(events).toEqual(['open'])
    await controller.signIn(credentials)
    expect(await running).toEqual(SAVED)
    expect(events).toEqual(['open', 'close', 'write token-new'])
  })

  it('does not ask a second time for a token that was just issued and then refused', async () => {
    const { controller, events, world, call } = await setup({
      routes: { write: [{ status: 401, body: tokenExpiredBody() }] },
    })
    const running = controller.runWrite(call)
    await flush()
    await controller.signIn(credentials)
    expect(await running).toEqual({ kind: 'done', result: REFUSED })
    expect(events).toEqual(['open', 'close', 'write token-new'])
    expect(world.seen.write).toHaveLength(1)
    expect(controller.getState().status).toBe('signedOut')
  })
})

describe('auth controller: a write whose token the server refuses (401)', () => {
  const refusedThenSaved: Routes = {
    write: [
      { status: 401, body: tokenExpiredBody() },
      { status: 200, body: { saved: true } },
    ],
  }

  it('opens the modal, and after the sign-in closes it and replays the write once with the new token', async () => {
    const { controller, events, world, call } = await setup({
      stored: sessionOf('token-old'),
      routes: refusedThenSaved,
    })
    const running = controller.runWrite(call)
    await flush()
    expect(events).toEqual(['write token-old', 'open'])
    await controller.signIn(credentials)
    expect(await running).toEqual(SAVED)
    expect(events).toEqual(['write token-old', 'open', 'close', 'write token-new'])
    expect(world.seen.write).toHaveLength(2)
    expect(controller.getState().session?.accessToken).toBe('token-new')
  })

  it('drops the refused session while the modal is open', async () => {
    const { controller, store, call } = await setup({
      stored: sessionOf('token-old'),
      routes: refusedThenSaved,
    })
    const running = controller.runWrite(call)
    await flush()
    expect(controller.getState()).toEqual({ status: 'signedOut', session: null })
    expect(await store.load()).toBeNull()
    controller.cancelSignIn()
    await running
  })

  it('is cancelled, and not replayed, when the user closes the modal', async () => {
    const { controller, events, world, call } = await setup({
      stored: sessionOf('token-old'),
      routes: refusedThenSaved,
    })
    const running = controller.runWrite(call)
    await flush()
    controller.cancelSignIn()
    expect(await running).toEqual(CANCELLED)
    expect(events).toEqual(['write token-old', 'open'])
    expect(world.seen.write).toHaveLength(1)
    expect(controller.getState().status).toBe('signedOut')
  })

  it('reports a 403 after the replay as it is, and does not replay again', async () => {
    const { controller, events, world, call } = await setup({
      stored: sessionOf('token-old'),
      routes: {
        write: [
          { status: 401, body: tokenExpiredBody() },
          { status: 403, body: forbiddenBody() },
        ],
      },
    })
    const running = controller.runWrite(call)
    await flush()
    await controller.signIn(credentials)
    expect(await running).toEqual({
      kind: 'done',
      result: { ok: false, error: { code: 'FORBIDDEN', status: 403 } },
    })
    expect(world.seen.write).toHaveLength(2)
    expect(events.filter((event) => event === 'open')).toHaveLength(1)
  })

  it('reports a second 401 as it is, opens no second modal and drops the session', async () => {
    const { controller, events, world, call } = await setup({
      stored: sessionOf('token-old'),
      routes: { write: [{ status: 401, body: tokenExpiredBody() }] },
    })
    const running = controller.runWrite(call)
    await flush()
    await controller.signIn(credentials)
    expect(await running).toEqual({ kind: 'done', result: REFUSED })
    expect(world.seen.write).toHaveLength(2)
    expect(events.filter((event) => event === 'open')).toHaveLength(1)
    expect(controller.getState().status).toBe('signedOut')
  })

  it('lets two refused writes share one modal, and replays each of them once', async () => {
    const { controller, events, world, call } = await setup({
      stored: sessionOf('token-old'),
      routes: {
        write: [
          { status: 401, body: tokenExpiredBody() },
          { status: 401, body: tokenExpiredBody() },
          { status: 200, body: { saved: true } },
        ],
      },
    })
    const first = controller.runWrite(call)
    const second = controller.runWrite(call)
    await flush()
    expect(events.filter((event) => event === 'open')).toHaveLength(1)
    await controller.signIn(credentials)
    expect(await first).toEqual(SAVED)
    expect(await second).toEqual(SAVED)
    expect(events.filter((event) => event === 'open')).toHaveLength(1)
    expect(events.filter((event) => event === 'close')).toHaveLength(1)
    expect(world.seen.write.map((seen) => seen.headers.Authorization)).toEqual([
      'Bearer token-old',
      'Bearer token-old',
      'Bearer token-new',
      'Bearer token-new',
    ])
  })

  it('uses a newer session instead of opening a modal when someone signed in while the call was out', async () => {
    const { controller, events, world, call } = await setup({
      stored: sessionOf('token-old'),
      routes: {
        write: [
          { status: 401, body: tokenExpiredBody(), delayMs: 30 },
          { status: 200, body: { saved: true } },
        ],
      },
    })
    const running = controller.runWrite(call)
    await flush()
    await controller.signIn(credentials)
    expect(await running).toEqual(SAVED)
    expect(events).toEqual(['write token-old', 'write token-new'])
    expect(world.seen.write).toHaveLength(2)
    expect(controller.getState().session?.accessToken).toBe('token-new')
  })
})

describe('auth controller: a session that expired while the app was open', () => {
  it('is not sent: the modal opens first', async () => {
    const { controller, events, world, store, clock, call } = await setup({
      stored: sessionOf('token-old'),
    })
    await controller.restore()
    expect(controller.getState().status).toBe('signedIn')
    clock.now = NOW + 25 * HOUR_MS
    const running = controller.runWrite(call)
    await flush()
    expect(events).toEqual(['open'])
    expect(world.seen.write).toHaveLength(0)
    expect(controller.getState().status).toBe('signedOut')
    expect(await store.load()).toBeNull()
    controller.cancelSignIn()
    expect(await running).toEqual(CANCELLED)
  })
})

describe('auth controller: a modal that cannot be shown or closed', () => {
  it('cancels the write when there is no presenter, and sends nothing', async () => {
    const { controller, world, call } = await setup({ presenter: null })
    expect(await controller.runWrite(call)).toEqual(CANCELLED)
    expect(world.seen.write).toHaveLength(0)
  })

  it('cancels the write when the modal cannot be opened, and can open it the next time', async () => {
    const events: string[] = []
    let attempts = 0
    const presenter: SignInPresenter = {
      open: () => {
        attempts += 1
        if (attempts === 1) throw new Error('The router is not ready.')
        events.push('open')
      },
      close: () => {
        events.push('close')
      },
    }
    const { controller, world, call } = await setup({ events, presenter })
    expect(await controller.runWrite(call)).toEqual(CANCELLED)
    const second = controller.runWrite(call)
    await flush()
    expect(events).toEqual(['open'])
    controller.cancelSignIn()
    expect(await second).toEqual(CANCELLED)
    expect(world.seen.write).toHaveLength(0)
  })

  it('still replays the write when the modal cannot be closed, because the user is signed in', async () => {
    const events: string[] = []
    const presenter: SignInPresenter = {
      open: () => {
        events.push('open')
      },
      close: () => {
        throw new Error('The router is gone.')
      },
    }
    const { controller, call } = await setup({ events, presenter })
    const running = controller.runWrite(call)
    await flush()
    await controller.signIn(credentials)
    expect(await running).toEqual(SAVED)
    expect(events).toEqual(['open', 'write token-new'])
  })

  it('does not throw when cancelSignIn is called with nothing waiting', async () => {
    const { controller } = await setup()
    expect(() => controller.cancelSignIn()).not.toThrow()
  })

  it('closes only a modal that it opened', async () => {
    const { controller, events } = await setup()
    await controller.signIn(credentials)
    expect(events).toEqual([])
  })
})
describe('auth controller: a dismissal while the modal is closing', () => {
  // Closing the modal removes the sign-in screen, and the screen tells the controller that it was removed (cancelSignIn), as it does
  // for the back arrow, the Android back button and a swipe down. That report must not cancel the write of a user who has just signed in.
  it('does not cancel the write when the screen reports its own removal while the modal closes', async () => {
    const events: string[] = []
    let dismiss: () => void = () => undefined
    const presenter: SignInPresenter = {
      open: () => {
        events.push('open')
      },
      close: async () => {
        events.push('closing')
        dismiss()
        await flush()
        events.push('closed')
      },
    }
    const { controller, world, call } = await setup({ events, presenter })
    dismiss = () => controller.cancelSignIn()
    const running = controller.runWrite(call)
    await flush()
    await controller.signIn(credentials)
    expect(await running).toEqual(SAVED)
    expect(events).toEqual(['open', 'closing', 'closed', 'write token-new'])
    expect(world.seen.write).toHaveLength(1)
  })
  it('lets two writes that share the modal both go ahead when the removal is reported while it closes', async () => {
    const events: string[] = []
    let dismiss: () => void = () => undefined
    const presenter: SignInPresenter = {
      open: () => {
        events.push('open')
      },
      close: async () => {
        events.push('closing')
        dismiss()
        await flush()
        events.push('closed')
      },
    }
    const { controller, world, call } = await setup({ events, presenter })
    dismiss = () => controller.cancelSignIn()
    const first = controller.runWrite(call)
    const second = controller.runWrite(call)
    await flush()
    await controller.signIn(credentials)
    expect(await first).toEqual(SAVED)
    expect(await second).toEqual(SAVED)
    expect(events.filter((event) => event === 'open')).toHaveLength(1)
    expect(world.seen.write).toHaveLength(2)
  })
  it('still cancels the write when the user dismisses the screen before signing in', async () => {
    const { controller, events, world, call } = await setup()
    const running = controller.runWrite(call)
    await flush()
    controller.cancelSignIn()
    expect(await running).toEqual(CANCELLED)
    expect(events).toEqual(['open'])
    expect(world.seen.write).toHaveLength(0)
  })
  it('changes nothing when the removal is reported after the write has gone ahead', async () => {
    const { controller, call } = await setup()
    const running = controller.runWrite(call)
    await flush()
    await controller.signIn(credentials)
    expect(await running).toEqual(SAVED)
    controller.cancelSignIn()
    expect(controller.getState().status).toBe('signedIn')
  })
  it('changes nothing when the removal is reported with nothing waiting and nobody signing in', async () => {
    const { controller, events } = await setup()
    await controller.restore()
    controller.cancelSignIn()
    expect(controller.getState().status).toBe('signedOut')
    expect(events).toEqual([])
  })
})
