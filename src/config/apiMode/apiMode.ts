/// <reference types="node" />
import { resolveApiMode, type ApiMode } from './resolveApiMode'

// Read when it is asked for. Expo copies the value into the bundle only when the name is written out exactly as below. Do not turn it into a
// variable, a destructuring or process.env[name]. apiMode.test.ts keeps it this way.
export function readApiMode(): ApiMode {
  return resolveApiMode({ rawMode: process.env.EXPO_PUBLIC_API_MODE, development: __DEV__ })
}
