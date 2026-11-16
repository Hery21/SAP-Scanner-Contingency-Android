// Which API the app talks to. live is the real backend. mock answers by itself, from the contract examples, so that the app runs without a
// backend (src/api/README.md). mock is only for development: a release build is always live, whatever the setting says.
export type ApiMode = 'live' | 'mock'

export type ApiModeInput = {
  // The raw value of EXPO_PUBLIC_API_MODE. Not set is undefined.
  rawMode: string | undefined
  // True in development, false in a release build.
  development: boolean
}

// Only the value mock (any letter case, spaces around it) in development gives mock. Everything else is live: a value that is not
// recognised, a value that is not set, and every release build. Live is the safe answer, because it is what the app did before the mode
// existed.
export function resolveApiMode({ rawMode, development }: ApiModeInput): ApiMode {
  if (!development) return 'live'
  return rawMode?.trim().toLowerCase() === 'mock' ? 'mock' : 'live'
}
