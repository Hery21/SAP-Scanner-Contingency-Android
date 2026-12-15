/// <reference types="node" />
import { resolveApiMode, type ApiMode } from './resolveApiMode'

// Read when it is asked for. Expo copies the value into the bundle only when the name is written out exactly as below. Do not turn it into a
// variable, a destructuring or process.env[name]. apiMode.test.ts keeps it this way.
export function readApiMode(): ApiMode {
  return resolveApiMode({
    rawMode: process.env.EXPO_PUBLIC_API_MODE,
    development: __DEV__,
    // Only the demo build sets this, and only to 1. A normal release build leaves it out, so it is always live.
    demo: process.env.EXPO_PUBLIC_DEMO_BUILD === '1',
  })
}
