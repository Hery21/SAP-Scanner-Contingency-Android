import { isDemoBuild, resolveApiMode } from './resolveApiMode'

const inDevelopment = (rawMode: string | undefined) =>
  resolveApiMode({ rawMode, development: true })
const inRelease = (rawMode: string | undefined) => resolveApiMode({ rawMode, development: false })
const inDemoBuild = (rawMode: string | undefined) =>
  resolveApiMode({ rawMode, development: false, demo: true })

describe('resolveApiMode: in development', () => {
  it.each(['mock', 'MOCK', 'Mock', ' mock ', '\tmock\n'])('is mock for %p', (raw) => {
    expect(inDevelopment(raw)).toBe('mock')
  })
  it.each(['live', 'LIVE', ' live '])('is live for %p', (raw) => {
    expect(inDevelopment(raw)).toBe('live')
  })
  it('is live when nothing is set, so that a build that forgot the setting talks to the real backend', () => {
    expect(inDevelopment(undefined)).toBe('live')
  })
  it.each(['', ' ', 'moc', 'mocks', 'mock2', 'true', '1', 'yes', 'no', 'fake'])(
    'is live for a value that is not mock: %p',
    (raw) => {
      expect(inDevelopment(raw)).toBe('live')
    },
  )
})

describe('resolveApiMode: in a release build', () => {
  it.each([undefined, 'mock', 'MOCK', ' mock ', 'live', '', 'nonsense'])(
    'is live whatever the value is: %p',
    (raw) => {
      expect(inRelease(raw)).toBe('live')
    },
  )
})

describe('resolveApiMode: in a demo build (a release build that was made on purpose with the mock)', () => {
  it.each(['mock', 'MOCK', ' mock '])('is mock for %p', (raw) => {
    expect(inDemoBuild(raw)).toBe('mock')
  })
  it.each([undefined, 'live', '', 'nonsense'])(
    'is still live when the value is not mock: %p',
    (raw) => {
      expect(inDemoBuild(raw)).toBe('live')
    },
  )
  it('is live in a release build without the demo switch, whatever the value is', () => {
    expect(resolveApiMode({ rawMode: 'mock', development: false, demo: false })).toBe('live')
  })
})

describe('isDemoBuild', () => {
  it('is true only for the mock in a release build, which only the demo switch can make', () => {
    expect(isDemoBuild('mock', false)).toBe(true)
    expect(isDemoBuild('mock', true)).toBe(false)
    expect(isDemoBuild('live', false)).toBe(false)
    expect(isDemoBuild('live', true)).toBe(false)
  })
})
