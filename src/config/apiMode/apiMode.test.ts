/// <reference types="node" />
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8')
const settings = (file: string) =>
  read(file)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== '' && !line.startsWith('#'))

describe('the reader of the API mode', () => {
  // The comments are taken out, so that a comment can neither satisfy these tests nor fail them: the comment of the file says what not to do.
  const code = read('src/config/apiMode/apiMode.ts').replace(/\/\/.*$/gm, '')
  it('writes the name of the variable out in full, because Expo copies the value into the bundle only then', () => {
    expect(code).toContain('process.env.EXPO_PUBLIC_API_MODE')
  })
  it('does not turn the name into a variable, an index or a destructuring', () => {
    expect(code).not.toMatch(/process\.env\[/)
    expect(code).not.toMatch(/\}\s*=\s*process\.env/)
  })
  it('writes the name of the demo switch out in full too, and leaves it off unless it is exactly 1', () => {
    expect(code).toContain("process.env.EXPO_PUBLIC_DEMO_BUILD === '1'")
  })
  it('gives the development flag of the app to the rule, so that a release build cannot use the mock', () => {
    expect(code).toContain('development: __DEV__')
  })
})

describe('the env files', () => {
  it('set the API mode to mock in development, because the backend is not ready', () => {
    expect(settings('.env.development')).toContain('EXPO_PUBLIC_API_MODE=mock')
  })
  it('still have the address of the API in development, for when the mode is live', () => {
    expect(
      settings('.env.development').some((line) => line.startsWith('EXPO_PUBLIC_API_URL=')),
    ).toBe(true)
  })
  it('hold only EXPO_PUBLIC_ variables', () => {
    for (const line of settings('.env.development')) {
      expect(line).toMatch(/^EXPO_PUBLIC_[A-Z0-9_]+=/)
    }
  })
  it.each(['.env', '.env.production', '.env.example'])(
    '%s does not set the mode to mock, which would reach a release',
    (file) => {
      if (existsSync(resolve(process.cwd(), file))) {
        expect(settings(file)).not.toContain('EXPO_PUBLIC_API_MODE=mock')
      }
    },
  )
})
