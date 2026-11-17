/// <reference types="node" />
import {
  APP_JSON,
  PACKAGE_JSON,
  cleanUp,
  crlf,
  makeFolder,
  read,
  runScript,
} from './releaseTestSupport'

afterEach(cleanUp)

function project(files: Record<string, string | null> = {}) {
  return makeFolder({ 'app.json': APP_JSON, 'package.json': PACKAGE_JSON, ...files })
}
const bump = (root: string, request: string, extra: string[] = []) =>
  runScript('bump-version.mjs', [request, '--root', root, ...extra])

describe('bump-version: what it raises', () => {
  it.each([
    ['patch', '1.0.1'],
    ['minor', '1.1.0'],
    ['major', '2.0.0'],
    ['2.5.1', '2.5.1'],
  ])('%s makes the version %s', (request, version) => {
    const root = project()
    expect(bump(root, request).code).toBe(0)
    expect(read(root, 'app.json')).toContain('"version": "' + version + '"')
    expect(read(root, 'package.json')).toContain('"version": "' + version + '"')
  })
  it('puts the lower numbers back to 0 when a higher one goes up', () => {
    const root = project({
      'app.json': APP_JSON.replace('1.0.0', '1.4.7'),
      'package.json': PACKAGE_JSON.replace('1.0.0', '1.4.7'),
    })
    bump(root, 'minor')
    expect(read(root, 'app.json')).toContain('"version": "1.5.0"')
    bump(root, 'major')
    expect(read(root, 'app.json')).toContain('"version": "2.0.0"')
  })
  it('raises the versionCode by one, whatever the version does', () => {
    const root = project()
    bump(root, 'patch')
    expect(read(root, 'app.json')).toContain('"versionCode": 2')
    bump(root, 'major')
    expect(read(root, 'app.json')).toContain('"versionCode": 3')
  })
  it('says what it did', () => {
    const run = bump(project(), 'minor')
    expect(run.out).toContain('1.0.0 -> 1.1.0')
    expect(run.out).toContain('1 -> 2')
  })
})

describe('bump-version: what it leaves alone', () => {
  it('changes only the three numbers, so that the formatting of the files stays as it is', () => {
    const root = project()
    bump(root, 'patch')
    expect(read(root, 'app.json')).toBe(
      APP_JSON.replace('1.0.0', '1.0.1').replace('"versionCode": 1', '"versionCode": 2'),
    )
    expect(read(root, 'package.json')).toBe(PACKAGE_JSON.replace('1.0.0', '1.0.1'))
  })
  it('keeps the inline list of permissions as it is written', () => {
    const root = project()
    bump(root, 'patch')
    expect(read(root, 'app.json')).toContain('"permissions": ["android.permission.VIBRATE"]')
  })
  it('keeps Windows line endings', () => {
    const root = project({ 'app.json': crlf(APP_JSON), 'package.json': crlf(PACKAGE_JSON) })
    expect(bump(root, 'patch').code).toBe(0)
    for (const name of ['app.json', 'package.json']) {
      const text = read(root, name)
      expect(text.split('\r\n').join('')).not.toContain('\n')
      expect(text).toContain('1.0.1')
    }
  })
  it('does not touch the dependencies of package.json, which have versions of their own', () => {
    const root = project()
    bump(root, 'patch')
    expect(read(root, 'package.json')).toContain('"expo": "~57.0.31"')
  })
  it('writes nothing in a dry run, and says so', () => {
    const root = project()
    const run = bump(root, 'patch', ['--dry-run'])
    expect(run.code).toBe(0)
    expect(run.out).toContain('Dry run')
    expect(read(root, 'app.json')).toBe(APP_JSON)
    expect(read(root, 'package.json')).toBe(PACKAGE_JSON)
  })
})

describe('bump-version: what it refuses, and then writes nothing', () => {
  function refused(request: string, files: Record<string, string | null> = {}, message = '') {
    const root = project(files)
    const before = [read(root, 'app.json'), read(root, 'package.json')]
    const run = bump(root, request)
    expect(run.code).toBe(1)
    if (message !== '') expect(run.err).toContain(message)
    expect([read(root, 'app.json'), read(root, 'package.json')]).toEqual(before)
  }
  it('refuses a version that is not higher than the current one', () => {
    refused('1.0.0', {}, 'not higher')
    refused('0.9.9', {}, 'not higher')
  })
  it('refuses something that is not a version', () => {
    refused('banana', {}, 'not major, minor, patch')
    refused('1.2', {}, 'not major, minor, patch')
    refused('01.2.3', {}, 'not major, minor, patch')
    refused('1.2.3-beta', {}, 'not major, minor, patch')
  })
  it('refuses when the version of app.json and of package.json are not equal', () => {
    refused('patch', { 'package.json': PACKAGE_JSON.replace('1.0.0', '1.0.5') }, 'not equal')
  })
  it('refuses when app.json has no versionCode, which is what Phase 6.0 adds', () => {
    refused(
      'patch',
      { 'app.json': APP_JSON.replace('      "versionCode": 1,\n', '') },
      'versionCode',
    )
  })
  it('refuses when a file is missing', () => {
    const root = makeFolder({ 'app.json': APP_JSON })
    const run = bump(root, 'patch')
    expect(run.code).toBe(1)
    expect(run.err).toContain('package.json')
  })
  it('asks what to raise when it is not told', () => {
    const run = runScript('bump-version.mjs', ['--root', project()])
    expect(run.code).toBe(1)
    expect(run.err).toContain('Say what to raise')
  })
})
