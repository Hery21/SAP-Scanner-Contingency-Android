/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { Platform } from 'react-native'
import { readApiBaseUrl } from './apiConfig'
import { resolveApiBaseUrl } from './resolveApiBaseUrl'

const VARIABLE = 'EXPO_PUBLIC_API_URL'

function readText(path: string): string {
  return readFileSync(resolve(process.cwd(), path), 'utf8')
}

// The KEY=VALUE lines of an env file. Comments and blank lines are left out.
function entries(path: string): [string, string][] {
  return readText(path)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== '' && !line.startsWith('#'))
    .map((line): [string, string] => {
      const at = line.indexOf('=')
      return at < 0 ? [line, ''] : [line.slice(0, at), line.slice(at + 1)]
    })
}

function valueOf(path: string): string | undefined {
  return entries(path).find(([key]) => key === VARIABLE)?.[1]
}

describe('apiConfig: reading the environment', () => {
  // Expo copies the value into the bundle only when the name is written out like this. A variable name, a
  // destructuring or process.env[name] would leave the value undefined in the app, and only on a device.
  it('reads the variable with a literal dotted name, so that Expo can inline it', () => {
    // Comments are removed first: a comment may name the forbidden forms in order to warn against them.
    const source = readText('src/config/apiConfig/apiConfig.ts')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, '')
    expect(source).toContain('process.env.' + VARIABLE)
    expect(source).not.toMatch(/process\.env\s*\[/)
    expect(source).not.toMatch(/\}\s*=\s*process\.env\b(?!\.)/)
    expect(source).not.toMatch(/=\s*process\.env\s*$/m)
  })

  it('gives the same answer as the resolver for the current environment', () => {
    expect(readApiBaseUrl()).toEqual(
      resolveApiBaseUrl({
        rawUrl: process.env.EXPO_PUBLIC_API_URL,
        platform: Platform.OS,
        development: __DEV__,
      }),
    )
  })

  it('does not throw, whatever the environment holds', () => {
    expect(() => readApiBaseUrl()).not.toThrow()
  })
})

describe('apiConfig: the env files', () => {
  it('.env.development points at the mock API', () => {
    expect(valueOf('.env.development')).toBe('http://localhost:8003')
  })

  it('.env.development works on the web and on the Android emulator', () => {
    const rawUrl = valueOf('.env.development')
    expect(resolveApiBaseUrl({ rawUrl, platform: 'web', development: true })).toEqual({
      ok: true,
      baseUrl: 'http://localhost:8003',
    })
    expect(resolveApiBaseUrl({ rawUrl, platform: 'android', development: true })).toEqual({
      ok: true,
      baseUrl: 'http://10.0.2.2:8003',
    })
  })

  it('.env.example documents the variable with a value that is valid', () => {
    const rawUrl = valueOf('.env.example')
    expect(rawUrl).toBeDefined()
    expect(resolveApiBaseUrl({ rawUrl, platform: 'web', development: true }).ok).toBe(true)
  })

  // Anything named EXPO_PUBLIC_ is copied into the app and can be read by anyone who has the app.
  it.each(['.env.development', '.env.example'])('%s holds only public variables', (path) => {
    const keys = entries(path).map(([key]) => key)
    expect(keys.length).toBeGreaterThan(0)
    for (const key of keys) {
      expect(key.startsWith('EXPO_PUBLIC_')).toBe(true)
    }
  })
})

// .gitignore ignores .env.*, which also matches .env.development. Git applies the last matching line, so the
// un-ignore lines must come after it. .env.local and .env.development.local must stay ignored.
describe('apiConfig: what git keeps', () => {
  const lines = readText('.gitignore')
    .split(/\r?\n/)
    .map((line) => line.trim())

  it('ignores the env files by default', () => {
    expect(lines).toContain('.env.*')
  })

  it.each(['!.env.development', '!.env.example'])(
    'un-ignores the file with %s, after the ignore line',
    (line) => {
      expect(lines).toContain(line)
      expect(lines.indexOf(line)).toBeGreaterThan(lines.indexOf('.env.*'))
    },
  )

  it('does not un-ignore the files that hold machine-specific values', () => {
    expect(lines).not.toContain('!.env.local')
    expect(lines).not.toContain('!.env.development.local')
    expect(lines).not.toContain('!.env.*')
  })
})
