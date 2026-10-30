// The adapter for a device: expo-secure-store keeps the value encrypted by the platform.
// It is passed in, so the tests need no native module. A failure of the native store is not caught here; sessionStore.ts does.
import { SESSION_KEY, type SessionAdapter } from './sessionStore'

export type SecureStoreLike = {
  getItemAsync(key: string): Promise<string | null>
  setItemAsync(key: string, value: string): Promise<void>
  deleteItemAsync(key: string): Promise<void>
}

export function createSecureStoreAdapter(store: SecureStoreLike): SessionAdapter {
  return {
    read: () => store.getItemAsync(SESSION_KEY),
    write: (value) => store.setItemAsync(SESSION_KEY, value),
    clear: () => store.deleteItemAsync(SESSION_KEY),
  }
}
