/// <reference types="node" />
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import appJson from '../../app.json'
import packageJson from '../../package.json'
import { cleanUp, makeFolder, runScript } from './releaseTestSupport'

afterEach(cleanUp)

// What keeps this repository, the scripts and the README of the release in step with each other.
const ROOT = process.cwd()
const text = (file: string) => readFileSync(resolve(ROOT, file), 'utf8')
const SCRIPTS = packageJson.scripts as Record<string, string>
const RELEASE_SCRIPTS = ['release:bump', 'release:check', 'release:sign', 'release:android']
const android = appJson.expo.android as unknown as { versionCode?: number; package?: string }

describe('the version of the app', () => {
  it('is major.minor.patch in app.json', () => {
    expect(appJson.expo.version).toMatch(/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/)
  })
  it('is the same in package.json, so that the two never say different things', () => {
    expect(packageJson.version).toBe(appJson.expo.version)
  })
  it('has a versionCode that is a whole number of at least 1, which Android compares', () => {
    expect(Number.isInteger(android.versionCode)).toBe(true)
    expect(android.versionCode).toBeGreaterThanOrEqual(1)
  })
  it('keeps the package name that was chosen in Phase 0.4', () => {
    expect(android.package).toBe('com.rapp.hana_contigency')
  })
})

describe('the npm scripts of the release', () => {
  it.each(RELEASE_SCRIPTS)('%s exists and runs a script that exists', (name) => {
    const command = SCRIPTS[name] ?? ''
    expect(command).toMatch(/^node tools\/release\/[a-z-]+\.mjs$/)
    expect(existsSync(resolve(ROOT, command.replace('node ', '')))).toBe(true)
  })
  it('are each in the README of the release, with how to run them', () => {
    const readme = text('docs/release/README.md')
    // The name must end there: release:sign is not release:signing.
    for (const name of RELEASE_SCRIPTS)
      expect(readme).toMatch(new RegExp('npm run ' + name + '(?![\\w:-])'))
  })
})

describe('the upload key', () => {
  const names = (file: string) =>
    [...new Set(text(file).match(/HANA_UPLOAD_[A-Z_]+/g) ?? [])]
      .filter((name) => !name.endsWith('_'))
      .sort()
  it('has the same four property names in the patch, in the check and in the README, so that they cannot drift apart', () => {
    const patch = names('tools/release/patch-signing.mjs')
    expect(patch).toEqual([
      'HANA_UPLOAD_KEY_ALIAS',
      'HANA_UPLOAD_KEY_PASSWORD',
      'HANA_UPLOAD_STORE_FILE',
      'HANA_UPLOAD_STORE_PASSWORD',
    ])
    expect(names('tools/release/check-release.mjs')).toEqual(patch)
    expect(names('docs/release/README.md')).toEqual(patch)
  })
  it('is kept out of git by the patterns of .gitignore', () => {
    const ignored = text('.gitignore')
      .split(/\r?\n/)
      .map((line) => line.trim())
    expect(ignored).toContain('*.keystore')
    expect(ignored).toContain('*.jks')
  })
  it('is not written anywhere in the scripts: no password and no path of a key', () => {
    for (const file of [
      'shared.mjs',
      'patch-signing.mjs',
      'check-release.mjs',
      'build-android.mjs',
      'bump-version.mjs',
    ]) {
      expect(text('tools/release/' + file)).not.toMatch(
        /(Password|password)\s*[=:]\s*['"][^'"]+['"]/,
      )
    }
  })
})

describe('the address of the backend for a release', () => {
  const example = () => text('docs/release/env.production.example')
  it('has an example file with an https address and nothing but EXPO_PUBLIC_ variables', () => {
    const lines = example()
      .split(/\r?\n/)
      .filter((line) => line.trim() !== '' && !line.startsWith('#'))
    expect(lines.length).toBeGreaterThan(0)
    for (const line of lines) expect(line).toMatch(/^EXPO_PUBLIC_[A-Z_]+=/)
    expect(example()).toContain('EXPO_PUBLIC_API_URL=https://')
  })
  it('is not accepted by the release check as it is, so that a placeholder never reaches a release', () => {
    const root = makeFolder({
      'app.json': text('app.json'),
      'package.json': text('package.json'),
      '.env.production': example(),
    })
    const run = runScript('check-release.mjs', ['--root', root, '--skip-signing'])
    expect(run.code).toBe(1)
    expect(run.out).toContain('still the placeholder')
  })
  it('is accepted once the address is the real one, and nothing else is wrong with the version of this repository', () => {
    const real = example().replace(
      /EXPO_PUBLIC_API_URL=.*/,
      'EXPO_PUBLIC_API_URL=https://hana.mycompany.co.id',
    )
    const root = makeFolder({
      'app.json': text('app.json'),
      'package.json': text('package.json'),
      '.env.production': real,
    })
    const run = runScript('check-release.mjs', ['--root', root, '--skip-signing'])
    expect(run.out.split('\n').filter((line) => line.startsWith('FAIL'))).toEqual([])
    expect(run.code).toBe(0)
  })
  it('is explained in the README of the release', () => {
    expect(text('docs/release/README.md')).toContain('.env.production')
    expect(text('docs/release/README.md')).toContain('env.production.example')
  })
})

describe('the README of the release', () => {
  const readme = () => text('docs/release/README.md')
  it('says how a version is raised, built, checked and tagged', () => {
    for (const word of ['release:bump', 'release:check', 'release:android', 'git tag'])
      expect(readme()).toContain(word)
  })
  it('warns what losing the key costs', () => {
    expect(readme().toLowerCase()).toContain('lost')
    expect(readme()).toContain('uninstall')
  })
  it('says that the way for the APK to reach the devices is the one decision that is open', () => {
    expect(readme()).toContain('How the APK reaches the devices')
  })
})
