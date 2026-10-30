/// <reference types="node" />
import { Platform } from 'react-native'
import { resolveApiBaseUrl, type ApiBaseUrlResult } from './resolveApiBaseUrl'

// Resolved when it is asked for and not when the app starts. Viewing and scanning work offline and need no API,
// so a missing or wrong URL must not stop the app. Whoever calls the API (unit 1.4) handles a rejected URL.
//
// Expo copies the value into the bundle only when the name is written out exactly as below. Do not turn it into a
// variable, a destructuring or process.env[name]. apiConfig.test.ts keeps it this way.
export function readApiBaseUrl(): ApiBaseUrlResult {
  return resolveApiBaseUrl({
    rawUrl: process.env.EXPO_PUBLIC_API_URL,
    platform: Platform.OS,
    development: __DEV__,
  })
}
