import signInExamples from '../../api/components/examples/auth.sign-in.json'
import { createDefaultSessionStore, sessionStore } from './defaultSessionStore'
import { parseSignInResponse, type Session } from './parseSignInResponse'
import type { SecureStoreLike } from './secureStoreAdapter'
import { SESSION_KEY } from './sessionStore'
import type { WebStorageLike } from './webStorageAdapter'

// The module is imported for its real export below; the native part is replaced.
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(() => Promise.resolve(null)),
  setItemAsync: jest.fn(() => Promise.resolve()),
  deleteItemAsync: jest.fn(() => Promise.resolve()),
}))

type ContractExample = { summary: string; value: unknown }
const examples: Record<string, ContractExample> = signInExamples
const NOW = Date.parse('2026-10-30T00:00:00.000Z')

function exampleSession(): Session {
  const result = parseSignInResponse(200, examples.success?.value)
  if (!result.ok) throw new Error('The contract success example must parse')
  return { ...result.session, expiresAt: new Date(NOW + 24 * 60 * 60 * 1000).toISOString() }
}

function fakeNative(): SecureStoreLike & { values: Map<string, string> } {
  const values = new Map<string, string>()
  return {
    values,
    getItemAsync: jest.fn((key: string) => Promise.resolve(values.get(key) ?? null)),
    setItemAsync: jest.fn((key: string, value: string) => {
      values.set(key, value)
      return Promise.resolve()
    }),
    deleteItemAsync: jest.fn((key: string) => {
      values.delete(key)
      return Promise.resolve()
    }),
  }
}

function fakeWeb(): WebStorageLike & { values: Map<string, string> } {
  const values = new Map<string, string>()
  return {
    values,
    getItem: jest.fn((key: string) => values.get(key) ?? null),
    setItem: jest.fn((key: string, value: string) => {
      values.set(key, value)
    }),
    removeItem: jest.fn((key: string) => {
      values.delete(key)
    }),
  }
}

describe('default session store: the web keeps the session in localStorage (development only)', () => {
  it('saves and loads under the session key, and never calls the native store', async () => {
    const native = fakeNative()
    const web = fakeWeb()
    const store = createDefaultSessionStore(
      'web',
      native,
      () => web,
      () => NOW,
    )
    const session = exampleSession()
    expect(await store.save(session)).toBe(true)
    expect(web.values.has(SESSION_KEY)).toBe(true)
    expect(await store.load()).toEqual(session)
    await store.clear()
    expect(web.values.size).toBe(0)
    expect(native.setItemAsync).not.toHaveBeenCalled()
    expect(native.getItemAsync).not.toHaveBeenCalled()
    expect(native.deleteItemAsync).not.toHaveBeenCalled()
  })

  it('keeps the session between two stores, as after a reload', async () => {
    const web = fakeWeb()
    const session = exampleSession()
    await createDefaultSessionStore(
      'web',
      fakeNative(),
      () => web,
      () => NOW,
    ).save(session)
    const afterReload = createDefaultSessionStore(
      'web',
      fakeNative(),
      () => web,
      () => NOW,
    )
    expect(await afterReload.load()).toEqual(session)
  })

  it('signs out for good: after clear a reload finds nothing', async () => {
    const web = fakeWeb()
    const store = createDefaultSessionStore(
      'web',
      fakeNative(),
      () => web,
      () => NOW,
    )
    await store.save(exampleSession())
    await store.clear()
    const afterReload = createDefaultSessionStore(
      'web',
      fakeNative(),
      () => web,
      () => NOW,
    )
    expect(await afterReload.load()).toBeNull()
  })

  it('works without a browser storage: nothing is kept, and nothing throws', async () => {
    const store = createDefaultSessionStore(
      'web',
      fakeNative(),
      () => undefined,
      () => NOW,
    )
    expect(await store.save(exampleSession())).toBe(false)
    expect(await store.load()).toBeNull()
    expect(await store.clear()).toBe(false)
  })

  it('works when the browser refuses the storage: nothing is kept, and nothing throws', async () => {
    const refuse = () => {
      throw new Error('The operation is insecure.')
    }
    const store = createDefaultSessionStore('web', fakeNative(), refuse, () => NOW)
    expect(await store.save(exampleSession())).toBe(false)
    expect(await store.load()).toBeNull()
  })
})

describe('default session store: a device uses the secure storage, never the browser storage', () => {
  it.each(['android', 'ios'])(
    'on %s the session goes to the native store under the session key',
    async (platform) => {
      const native = fakeNative()
      const web = fakeWeb()
      const getWeb = jest.fn(() => web)
      const store = createDefaultSessionStore(platform, native, getWeb, () => NOW)
      const session = exampleSession()
      expect(await store.save(session)).toBe(true)
      expect(native.setItemAsync).toHaveBeenCalledTimes(1)
      expect(native.values.has(SESSION_KEY)).toBe(true)
      expect(await store.load()).toEqual(session)
      expect(getWeb).not.toHaveBeenCalled()
      expect(web.setItem).not.toHaveBeenCalled()
    },
  )

  it('keeps the session between two stores, as after a restart', async () => {
    const native = fakeNative()
    const session = exampleSession()
    await createDefaultSessionStore(
      'android',
      native,
      () => undefined,
      () => NOW,
    ).save(session)
    const afterRestart = createDefaultSessionStore(
      'android',
      native,
      () => undefined,
      () => NOW,
    )
    expect(await afterRestart.load()).toEqual(session)
  })

  it('removes it from the native store on clear', async () => {
    const native = fakeNative()
    const store = createDefaultSessionStore(
      'android',
      native,
      () => undefined,
      () => NOW,
    )
    await store.save(exampleSession())
    await store.clear()
    expect(native.values.size).toBe(0)
  })
})

describe('default session store: the one the app uses', () => {
  it('offers load, save and clear', () => {
    expect(typeof sessionStore.load).toBe('function')
    expect(typeof sessionStore.save).toBe('function')
    expect(typeof sessionStore.clear).toBe('function')
  })
})
