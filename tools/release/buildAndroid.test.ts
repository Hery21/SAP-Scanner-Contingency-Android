/// <reference types="node" />
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { APP_JSON, PACKAGE_JSON, cleanUp, makeFolder, runScript } from './releaseTestSupport'

afterEach(cleanUp)

// What this file can check without Android: the order of the steps, what a dry run does, and that a build that is not ready stops at the first step.
// Prebuild and Gradle are not run by these tests. They are run by hand (docs/release/README.md).
const dry = (root: string, extra: string[] = []) =>
  runScript('build-android.mjs', ['--root', root, '--dry-run', ...extra])
const titles = (out: string) =>
  out
    .split('\n')
    .filter((line) => line.startsWith('== '))
    .map((line) => line.replace(/^== \d+\/\d+ /, ''))

describe('build-android: the steps', () => {
  it('has the steps in the order that matters: check, generate, sign, build', () => {
    const run = dry(makeFolder())
    expect(run.code).toBe(0)
    expect(titles(run.out)).toEqual([
      'check the release setup',
      'generate the Android project',
      'sign releases with the upload key',
      'build the release APK',
    ])
  })
  it('signs after it has generated the project, because generating it again with --clean deletes the signing', () => {
    const order = titles(dry(makeFolder()).out)
    expect(order.indexOf('sign releases with the upload key')).toBeGreaterThan(
      order.indexOf('generate the Android project'),
    )
    expect(order.indexOf('build the release APK')).toBeGreaterThan(
      order.indexOf('sign releases with the upload key'),
    )
  })
  it('takes the backend address from .env.production, because .env.local would win otherwise', () => {
    const root = makeFolder({ '.env.production': 'EXPO_PUBLIC_API_URL=http://172.20.63.27:8888\n' })
    expect(dry(root).out).toContain('from .env.production: http://172.20.63.27:8888')
  })
  it('generates the project clean, for Android only, and without installing packages', () => {
    expect(dry(makeFolder()).out).toContain(
      'npx expo prebuild --platform android --clean --no-install',
    )
  })
  it('builds the release variant, and starts Gradle inside the android folder', () => {
    const root = makeFolder()
    const out = dry(root).out
    expect(out).toContain(':app:assembleRelease --no-daemon --stacktrace')
    expect(out).toContain('-PreactNativeArchitectures=arm64-v8a')
    expect(out).toContain('-Pandroid.enableMinifyInReleaseBuilds=true')
    expect(out).toContain('-Pandroid.enableShrinkResourcesInReleaseBuilds=true')
    expect(out).toContain('(in ' + join(root, 'android') + ')')
  })
  it('has no step that builds the debug variant', () => {
    expect(dry(makeFolder()).out).not.toContain('assembleDebug')
  })
  it('leaves the check out with --skip-check, and nothing else', () => {
    expect(titles(dry(makeFolder(), ['--skip-check']).out)).toEqual([
      'generate the Android project',
      'sign releases with the upload key',
      'build the release APK',
    ])
  })
  it('patches the build.gradle of the project that it generates', () => {
    const root = makeFolder()
    expect(dry(root).out).toContain(join(root, 'android', 'app', 'build.gradle'))
  })
  it('says that it ran nothing, and makes no android folder', () => {
    const root = makeFolder()
    const run = dry(root)
    expect(run.out).toContain('Dry run: nothing was run')
    expect(existsSync(join(root, 'android'))).toBe(false)
  })
})

describe('build-android: a project that is not ready', () => {
  it('stops at the check, before it generates anything', () => {
    const root = makeFolder({ 'app.json': APP_JSON, 'package.json': PACKAGE_JSON })
    const run = runScript('build-android.mjs', ['--root', root])
    expect(run.code).toBe(1)
    expect(run.out).toContain('FAIL')
    expect(run.err).toContain('"check the release setup" failed')
    expect(run.err).toContain('No release APK was made')
    expect(run.out).not.toContain('generate the Android project')
    expect(existsSync(join(root, 'android'))).toBe(false)
  })
})
