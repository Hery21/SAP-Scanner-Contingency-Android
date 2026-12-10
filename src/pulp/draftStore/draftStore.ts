// The unfinished work of a loading screen, kept on the device: one file for each user and screen, so that the scans survive leaving the screen and
// restarting the app. Where the bytes go is an adapter, so the rules can be tested without a device.
import type { Values } from '../../spec/types'

export type Draft = {
  readonly values: Values
  readonly batches: readonly string[]
  readonly scannedAt: Readonly<Record<string, number>>
  // The idempotency key of a posting that was started, with the body that it was made for.
  readonly key: { readonly value: string; readonly body: string } | null
  // The document of a posting that succeeded while nobody was looking at the screen.
  readonly posted?: string
}

export type DraftAdapter = {
  read(name: string): Promise<string | null>
  write(name: string, text: string): Promise<void>
  remove(name: string): Promise<void>
  removeStartingWith(prefix: string): Promise<void>
}

// None of these throws: a storage that fails is the same as no draft.
export type DraftStore = {
  load(user: string, screen: string): Promise<Draft | null>
  save(user: string, screen: string, draft: Draft): Promise<void>
  clear(user: string, screen: string): Promise<void>
  // The drafts of one user: another user of the same device keeps theirs.
  clearUser(user: string): Promise<void>
}

const VERSION = 1

type UnknownRecord = Record<string, unknown>
const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const all = (value: unknown, type: 'string' | 'number'): value is UnknownRecord =>
  isRecord(value) && Object.values(value).every((item) => typeof item === type)

function readDraft(text: string): Draft | null {
  let stored: unknown
  try {
    stored = JSON.parse(text)
  } catch {
    return null
  }
  if (!isRecord(stored) || stored.v !== VERSION || !isRecord(stored.draft)) return null
  const { values, batches, scannedAt, key, posted } = stored.draft
  if (!all(values, 'string') || !all(scannedAt, 'number')) return null
  if (!Array.isArray(batches) || !batches.every((batch) => typeof batch === 'string')) return null
  if (
    key !== null &&
    !(isRecord(key) && typeof key.value === 'string' && typeof key.body === 'string')
  )
    return null
  if (posted !== undefined && typeof posted !== 'string') return null
  return stored.draft as unknown as Draft
}

// Names that are safe as file names. The part of the user has no dot, so that one user's names never start with another's.
const safe = (text: string): string => text.replace(/[^A-Za-z0-9._-]/g, '_')
const prefixOf = (user: string): string => safe(user).replace(/[.]/g, '_') + '.'
const nameOf = (user: string, screen: string): string => prefixOf(user) + safe(screen)

export function createDraftStore(adapter: DraftAdapter): DraftStore {
  // Calls run one after the other, so that a later save is never overtaken by an earlier one.
  let queue: Promise<unknown> = Promise.resolve()
  function enqueue<T>(task: () => Promise<T>, otherwise: T): Promise<T> {
    const run = queue.then(task).catch(() => otherwise)
    queue = run
    return run
  }
  return {
    load: (user, screen) =>
      enqueue<Draft | null>(async () => {
        const name = nameOf(user, screen)
        const text = await adapter.read(name)
        if (text === null) return null
        const draft = readDraft(text)
        if (draft === null) await adapter.remove(name)
        return draft
      }, null),
    save: (user, screen, draft) =>
      enqueue(
        () => adapter.write(nameOf(user, screen), JSON.stringify({ v: VERSION, draft })),
        undefined,
      ),
    clear: (user, screen) => enqueue(() => adapter.remove(nameOf(user, screen)), undefined),
    clearUser: (user) => enqueue(() => adapter.removeStartingWith(prefixOf(user)), undefined),
  }
}

// For tests: nothing outlives the test.
export function createMemoryDraftAdapter(): DraftAdapter {
  const files = new Map<string, string>()
  return {
    read: (name) => Promise.resolve(files.get(name) ?? null),
    write: (name, text) => {
      files.set(name, text)
      return Promise.resolve()
    },
    remove: (name) => {
      files.delete(name)
      return Promise.resolve()
    },
    removeStartingWith: (prefix) => {
      for (const name of files.keys()) if (name.startsWith(prefix)) files.delete(name)
      return Promise.resolve()
    },
  }
}
