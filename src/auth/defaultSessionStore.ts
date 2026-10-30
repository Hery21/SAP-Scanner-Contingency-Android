// The session store the app uses: secure storage on a device, localStorage on the web (development only).
import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'
import { createSecureStoreAdapter, type SecureStoreLike } from './secureStoreAdapter'
import { createSessionStore, type SessionStore } from './sessionStore'
import {
  createWebStorageAdapter,
  getBrowserStorage,
  type WebStorageLike,
} from './webStorageAdapter'

export function createDefaultSessionStore(
  platform: string,
  secureStore: SecureStoreLike,
  getWebStorage: () => WebStorageLike | undefined,
  now?: () => number,
): SessionStore {
  const adapter =
    platform === 'web'
      ? createWebStorageAdapter(getWebStorage)
      : createSecureStoreAdapter(secureStore)
  return createSessionStore(adapter, now)
}

export const sessionStore: SessionStore = createDefaultSessionStore(
  Platform.OS,
  SecureStore,
  getBrowserStorage,
)
