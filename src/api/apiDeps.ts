import { readApiMode } from '../config/apiMode/apiMode'
import type { ApiMode } from '../config/apiMode/resolveApiMode'
import type { ApiClientDeps } from './callApi'
import { defaultApiDeps } from './defaultDeps'
import { createMockApiDeps } from './mock/mockDeps'

// The dependencies of the API client for a mode: the mock inside the app, or the real client, which is the very same object as before the
// mode existed (defaultDeps.ts is not changed).
export function createAppApiDeps(mode: ApiMode): ApiClientDeps {
  return mode === 'mock' ? createMockApiDeps() : defaultApiDeps
}

// What the app uses. The mode is read once, when the app starts: change EXPO_PUBLIC_API_MODE and restart with npx expo start --clear.
export const appApiDeps = createAppApiDeps(readApiMode())
