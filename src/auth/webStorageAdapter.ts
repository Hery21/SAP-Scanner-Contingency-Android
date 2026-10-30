// The adapter for the web, which is for development only: localStorage, so a reload keeps the session.
// A token in localStorage can be read by any script on the page. That is accepted because the web build is not released;
// a device always uses secure storage (secureStoreAdapter.ts).
//
// The storage is looked up on every call, inside the promise: a browser can throw when the storage is blocked, and the
// session store turns any failure into "nothing found" or false.
import { SESSION_KEY, type SessionAdapter } from './sessionStore'

export type WebStorageLike = {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export function getBrowserStorage(): WebStorageLike | undefined {
  return (globalThis as { localStorage?: WebStorageLike }).localStorage
}

export function createWebStorageAdapter(
  getStorage: () => WebStorageLike | undefined,
): SessionAdapter {
  function storage(): WebStorageLike {
    const found = getStorage()
    if (found === undefined) throw new Error('There is no web storage.')
    return found
  }
  return {
    read: () => Promise.resolve().then(() => storage().getItem(SESSION_KEY)),
    write: (value) => Promise.resolve().then(() => storage().setItem(SESSION_KEY, value)),
    clear: () => Promise.resolve().then(() => storage().removeItem(SESSION_KEY)),
  }
}
