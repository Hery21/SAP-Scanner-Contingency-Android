import signInExamples from '../../api/components/examples/auth.sign-in.json'
import { parseSignInResponse, type Session } from './parseSignInResponse'
import {
  EXPIRY_MARGIN_MS,
  SESSION_KEY,
  STORAGE_VERSION,
  createMemoryAdapter,
  createSessionStore,
  isExpired,
  type SessionAdapter,
} from './sessionStore'

type ContractExample = { summary: string; value: unknown }
const examples: Record<string, ContractExample> = signInExamples

const NOW = Date.parse('2026-10-30T00:00:00.000Z')
const HOUR_MS = 60 * 60 * 1000

// A real session: the contract success example, read by the parser.
function exampleSession(expiresInMs = 24 * HOUR_MS): Session {
  const result = parseSignInResponse(200, examples.success?.value)
  if (!result.ok) throw new Error('The contract success example must parse')
  return { ...result.session, expiresAt: new Date(NOW + expiresInMs).toISOString() }
}

function newStore(adapter: SessionAdapter = createMemoryAdapter()) {
  return createSessionStore(adapter, () => NOW)
}

// A memory adapter whose chosen call always fails.
function failing(on: 'read' | 'write' | 'clear'): SessionAdapter {
  const inner = createMemoryAdapter()
  const fail = () => Promise.reject(new Error('the storage failed'))
  return {
    read: on === 'read' ? fail : () => inner.read(),
    write: on === 'write' ? fail : (value) => inner.write(value),
    clear: on === 'clear' ? fail : () => inner.clear(),
  }
}

// A memory adapter whose write takes a while, to prove that the calls run one after the other.
function slowWrite(inner: SessionAdapter, ms: number): SessionAdapter {
  return {
    read: () => inner.read(),
    write: async (value) => {
      await new Promise<void>((resolve) => setTimeout(resolve, ms))
      await inner.write(value)
    },
    clear: () => inner.clear(),
  }
}

describe('session store: the key', () => {
  it('is one that SecureStore accepts: letters, digits, dot, dash and underscore', () => {
    expect(SESSION_KEY).toMatch(/^[A-Za-z0-9._-]+$/)
  })
})

describe('session store: saving and loading', () => {
  it('has nothing to load at first', async () => {
    expect(await newStore().load()).toBeNull()
  })

  it('loads what was saved', async () => {
    const store = newStore()
    const session = exampleSession()
    expect(await store.save(session)).toBe(true)
    expect(await store.load()).toEqual(session)
  })

  it('loads the same session again and again', async () => {
    const store = newStore()
    await store.save(exampleSession())
    expect(await store.load()).toEqual(await store.load())
  })

  it('replaces the earlier session', async () => {
    const store = newStore()
    const first = exampleSession()
    const second = { ...exampleSession(), accessToken: 'a-newer-token' }
    await store.save(first)
    await store.save(second)
    expect(await store.load()).toEqual(second)
  })

  it('loads a session that has no roles', async () => {
    const store = newStore()
    const session = exampleSession()
    const noRoles = { ...session, user: { ...session.user, roles: [] } }
    await store.save(noRoles)
    expect(await store.load()).toEqual(noRoles)
  })

  it('removes the session on clear', async () => {
    const adapter = createMemoryAdapter()
    const store = newStore(adapter)
    await store.save(exampleSession())
    expect(await store.clear()).toBe(true)
    expect(await store.load()).toBeNull()
    expect(await adapter.read()).toBeNull()
  })

  it('can clear when nothing is stored', async () => {
    expect(await newStore().clear()).toBe(true)
  })
})

describe('session store: what is written', () => {
  it('writes a versioned JSON value', async () => {
    const adapter = createMemoryAdapter()
    await newStore(adapter).save(exampleSession())
    const stored = JSON.parse((await adapter.read()) ?? 'null') as { v: number }
    expect(stored.v).toBe(STORAGE_VERSION)
  })

  it('writes only the known fields, so nothing else from an answer is kept', async () => {
    const adapter = createMemoryAdapter()
    const session = exampleSession()
    const wide = {
      ...session,
      password: 'must-not-be-stored',
      extra: 'must-not-be-stored',
      user: { ...session.user, password: 'must-not-be-stored' },
    }
    await newStore(adapter).save(wide as unknown as Session)
    const written = (await adapter.read()) ?? ''
    expect(written).not.toContain('must-not-be-stored')
    expect(written).toContain(session.accessToken)
  })
})

describe('session store: an expired session', () => {
  it.each([
    ['an hour left', HOUR_MS, false],
    ['two minutes left', 2 * 60 * 1000, false],
    ['one second more than the margin left', EXPIRY_MARGIN_MS + 1000, false],
    ['exactly the margin left', EXPIRY_MARGIN_MS, true],
    ['thirty seconds left', 30 * 1000, true],
    ['just expired', 0, true],
    ['expired an hour ago', -HOUR_MS, true],
  ])('has %s: expired is %p', (_what, leftMs, expired) => {
    expect(isExpired({ expiresAt: new Date(NOW + leftMs).toISOString() }, NOW)).toBe(expired)
  })

  it('counts a date that cannot be read as expired', () => {
    expect(isExpired({ expiresAt: 'tomorrow' }, NOW)).toBe(true)
  })

  it('keeps the margin at one minute', () => {
    expect(EXPIRY_MARGIN_MS).toBe(60 * 1000)
  })

  it('loads nothing for an expired session, and removes it', async () => {
    const adapter = createMemoryAdapter()
    const store = newStore(adapter)
    await store.save(exampleSession(-HOUR_MS))
    expect(await store.load()).toBeNull()
    expect(await adapter.read()).toBeNull()
  })

  it('loads nothing for a session that expires within the margin', async () => {
    const store = newStore()
    await store.save(exampleSession(30 * 1000))
    expect(await store.load()).toBeNull()
  })

  it('uses the clock it was given, so a session can expire while the app is open', async () => {
    let now = NOW
    const store = createSessionStore(createMemoryAdapter(), () => now)
    await store.save(exampleSession(2 * HOUR_MS))
    expect(await store.load()).not.toBeNull()
    now = NOW + 3 * HOUR_MS
    expect(await store.load()).toBeNull()
  })
})

describe('session store: a value that cannot be used', () => {
  const empty = JSON.stringify({ v: STORAGE_VERSION, session: {} })
  const legacy = JSON.stringify({
    v: STORAGE_VERSION,
    session: { status: true, token: 'Bearer legacy', user: { EmployeeID: 'EMP_1' } },
  })

  it.each([
    ['text that is not JSON', 'not json'],
    ['JSON null', 'null'],
    ['a JSON array', '[]'],
    ['an empty object', '{}'],
    ['another version', JSON.stringify({ v: STORAGE_VERSION + 1, session: {} })],
    ['no session', JSON.stringify({ v: STORAGE_VERSION })],
    ['an empty session', empty],
    ['an empty token', JSON.stringify({ v: STORAGE_VERSION, session: { accessToken: '' } })],
    ['the legacy answer', legacy],
    ['an empty string', ''],
  ])('loads nothing for %s, and removes it', async (_what, value) => {
    const adapter = createMemoryAdapter()
    await adapter.write(value)
    const store = newStore(adapter)
    expect(await store.load()).toBeNull()
    expect(await adapter.read()).toBeNull()
  })

  it('never throws for a value that is almost right', async () => {
    const adapter = createMemoryAdapter()
    await adapter.write('{"v":1,"session":{"accessToken":"x","tokenType":"Bearer"}}')
    await expect(newStore(adapter).load()).resolves.toBeNull()
  })
})

describe('session store: storage that fails', () => {
  it('loads nothing when reading fails, and does not throw', async () => {
    expect(await newStore(failing('read')).load()).toBeNull()
  })

  it('reports a failed save as false, and does not throw', async () => {
    expect(await newStore(failing('write')).save(exampleSession())).toBe(false)
  })

  it('reports a failed clear as false, and does not throw', async () => {
    expect(await newStore(failing('clear')).clear()).toBe(false)
  })

  it('keeps working after a failure', async () => {
    const inner = createMemoryAdapter()
    let failNext = true
    const adapter: SessionAdapter = {
      read: () => inner.read(),
      write: (value) => {
        if (failNext) {
          failNext = false
          return Promise.reject(new Error('the storage failed'))
        }
        return inner.write(value)
      },
      clear: () => inner.clear(),
    }
    const store = newStore(adapter)
    const session = exampleSession()
    expect(await store.save(session)).toBe(false)
    expect(await store.save(session)).toBe(true)
    expect(await store.load()).toEqual(session)
  })

  it('never repeats the token in what it reports', async () => {
    const session = exampleSession()
    const results = [
      await newStore(failing('write')).save(session),
      await newStore(failing('clear')).clear(),
      await newStore(failing('read')).load(),
    ]
    expect(JSON.stringify(results)).not.toContain(session.accessToken)
  })
})

describe('session store: calls run one after the other', () => {
  it('keeps a sign-out that comes right after a sign-in', async () => {
    const inner = createMemoryAdapter()
    const store = newStore(slowWrite(inner, 30))
    const saved = store.save(exampleSession())
    const cleared = store.clear()
    await Promise.all([saved, cleared])
    expect(await inner.read()).toBeNull()
    expect(await store.load()).toBeNull()
  })

  it('keeps a sign-in that comes right after a sign-out', async () => {
    const inner = createMemoryAdapter()
    const store = newStore(slowWrite(inner, 30))
    const session = exampleSession()
    const cleared = store.clear()
    const saved = store.save(session)
    await Promise.all([cleared, saved])
    expect(await store.load()).toEqual(session)
  })

  it('loads what a save in progress is writing', async () => {
    const store = newStore(slowWrite(createMemoryAdapter(), 30))
    const session = exampleSession()
    void store.save(session)
    expect(await store.load()).toEqual(session)
  })
})
