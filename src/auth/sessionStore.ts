// Keeps the signed-in session between app starts. The logic lives here; where the bytes go is an adapter with three calls,
// so the rules can be tested without a device (secureStoreAdapter.ts is the one for a device, webStorageAdapter.ts for the web).
import { parseSignInResponse, type Session } from './parseSignInResponse'

// The session is one value under this key. A key may hold letters, digits, dot, dash and underscore (SecureStore's rule).
export const SESSION_KEY = 'hana_contigency.session'

export type SessionAdapter = {
  read(): Promise<string | null>
  write(value: string): Promise<void>
  clear(): Promise<void>
}

// None of these throws: a storage that fails is reported as nothing found (load) or false (save, clear).
// The app then simply asks the operator to sign in again.
export type SessionStore = {
  // The stored session, or null when there is none, it is expired, or it cannot be read. Unusable values are removed.
  load(): Promise<Session | null>
  save(session: Session): Promise<boolean>
  clear(): Promise<boolean>
}

// Bump it when the stored shape changes. An older value is then removed and the operator signs in again.
export const STORAGE_VERSION = 2

// A token that expires in the next minute is treated as expired, so it is not sent just to be refused on the way.
export const EXPIRY_MARGIN_MS = 60000

export function isExpired(session: Pick<Session, 'expiresAt'>, nowMs: number): boolean {
  const expiresAtMs = Date.parse(session.expiresAt)
  return Number.isNaN(expiresAtMs) || expiresAtMs - EXPIRY_MARGIN_MS <= nowMs
}

// The stored value has the shape of a sign-in answer, so it is read back by the same parser and is as strict as a fresh answer.
function serialize(session: Session): string {
  return JSON.stringify({
    v: STORAGE_VERSION,
    session: {
      accessToken: session.accessToken,
      tokenType: 'Bearer',
      expiresAt: session.expiresAt,
      user: {
        employeeId: session.user.employeeId,
        userName: session.user.userName,
        name: session.user.name,
        roles: [...session.user.roles],
        whCode: session.user.whCode,
        whLoc: session.user.whLoc,
        loading: session.user.loading,
        contingencyActive: session.user.contingencyActive,
      },
    },
  })
}

function deserialize(text: string): Session | null {
  let stored: unknown
  try {
    stored = JSON.parse(text)
  } catch {
    return null
  }
  if (typeof stored !== 'object' || stored === null) return null
  const { v, session } = stored as { v?: unknown; session?: unknown }
  if (v !== STORAGE_VERSION) return null
  const result = parseSignInResponse(200, session)
  return result.ok ? result.session : null
}

export function createSessionStore(
  adapter: SessionAdapter,
  now: () => number = Date.now,
): SessionStore {
  // Calls run one after the other, so a sign-out that follows a sign-in closely always ends with no session.
  let queue: Promise<unknown> = Promise.resolve()
  function enqueue<T>(task: () => Promise<T>): Promise<T> {
    const run = queue.then(task)
    queue = run.catch(() => undefined)
    return run
  }

  async function clearQuietly(): Promise<boolean> {
    try {
      await adapter.clear()
      return true
    } catch {
      return false
    }
  }

  return {
    load: () =>
      enqueue(async () => {
        let text: string | null
        try {
          text = await adapter.read()
        } catch {
          return null
        }
        if (text === null) return null
        const session = deserialize(text)
        if (session === null || isExpired(session, now())) {
          await clearQuietly()
          return null
        }
        return session
      }),
    save: (session) =>
      enqueue(async () => {
        try {
          await adapter.write(serialize(session))
          return true
        } catch {
          return false
        }
      }),
    clear: () => enqueue(clearQuietly),
  }
}

// For tests: nothing outlives the test.
export function createMemoryAdapter(): SessionAdapter {
  let value: string | null = null
  return {
    read: () => Promise.resolve(value),
    write: (next) => {
      value = next
      return Promise.resolve()
    },
    clear: () => {
      value = null
      return Promise.resolve()
    },
  }
}
