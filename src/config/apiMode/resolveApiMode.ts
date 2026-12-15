// Which API the app talks to. live is the real backend. mock answers by itself, from the contract examples, so that the app runs without a
// backend (src/api/README.md). mock is only for development: a release build is always live, whatever the setting says.
export type ApiMode = 'live' | 'mock'

export type ApiModeInput = {
  // The raw value of EXPO_PUBLIC_API_MODE. Not set is undefined.
  rawMode: string | undefined
  // True in development, false in a release build.
  development: boolean
  // True only in a demo build: a release build that was made on purpose with the mock, to show the app without a backend (docs/release/README.md).
  demo?: boolean
}

// Only the value mock (any letter case, spaces around it) in development gives mock. Everything else is live: a value that is not
// recognised, a value that is not set, and every release build. Live is the safe answer, because it is what the app did before the mode
// existed.
export function resolveApiMode({ rawMode, development, demo = false }: ApiModeInput): ApiMode {
  if (!development && !demo) return 'live'
  return rawMode?.trim().toLowerCase() === 'mock' ? 'mock' : 'live'
}

// A release build that runs the mock. The app shows a banner for it, so that nobody takes it for the real app.
export const isDemoBuild = (mode: ApiMode, development: boolean): boolean =>
  mode === 'mock' && !development
