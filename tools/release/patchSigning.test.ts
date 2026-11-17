/// <reference types="node" />
import { BUILD_GRADLE, cleanUp, crlf, makeFolder, read, runScript } from './releaseTestSupport'

afterEach(cleanUp)

const FILE = 'android/app/build.gradle'
const folderWith = (text: string) => makeFolder({ [FILE]: text })
const patch = (root: string) => runScript('patch-signing.mjs', ['--file', root + '/' + FILE])

// The lines of the file between a line that starts a block and the line that closes it.
function blockOf(text: string, start: RegExp): string[] {
  const lines = text.split(/\r?\n/)
  const at = lines.findIndex((line) => start.test(line))
  const indent = /^\s*/.exec(lines[at] ?? '')?.[0] ?? ''
  const end = lines.findIndex((line, index) => index > at && line === indent + '}')
  return lines.slice(at, end + 1)
}

describe('patch-signing: what it adds', () => {
  it('adds a release signing config that reads the key from the HANA_UPLOAD properties', () => {
    const root = folderWith(BUILD_GRADLE)
    expect(patch(root).code).toBe(0)
    const signing = blockOf(read(root, FILE), /^\s*signingConfigs \{/).join('\n')
    expect(signing).toContain("findProperty('HANA_UPLOAD_STORE_FILE')")
    expect(signing).toContain("storePassword findProperty('HANA_UPLOAD_STORE_PASSWORD')")
    expect(signing).toContain("keyAlias findProperty('HANA_UPLOAD_KEY_ALIAS')")
    expect(signing).toContain("keyPassword findProperty('HANA_UPLOAD_KEY_PASSWORD')")
  })
  it('puts the release config inside signingConfigs, after the debug one', () => {
    const root = folderWith(BUILD_GRADLE)
    patch(root)
    const signing = blockOf(read(root, FILE), /^\s*signingConfigs \{/)
    const debug = signing.findIndex((line) => /^\s*debug \{/.test(line))
    const release = signing.findIndex((line) => /^\s*release \{/.test(line))
    expect(debug).toBeGreaterThan(0)
    expect(release).toBeGreaterThan(debug)
  })
  it('points the release build type at it, and nothing else', () => {
    const root = folderWith(BUILD_GRADLE)
    patch(root)
    const text = read(root, FILE)
    const types = blockOf(text, /^\s*buildTypes \{/)
    const release = blockOf(types.join('\n'), /^\s*release \{/).join('\n')
    expect(release).toContain('signingConfig signingConfigs.release')
    expect(release).not.toContain('signingConfigs.debug')
    expect(text.match(/signingConfig signingConfigs\.release/g)).toHaveLength(1)
  })
  it('leaves the debug build type signed with the debug key', () => {
    const root = folderWith(BUILD_GRADLE)
    patch(root)
    const types = blockOf(read(root, FILE), /^\s*buildTypes \{/)
    const debug = blockOf(types.join('\n'), /^\s*debug \{/).join('\n')
    expect(debug).toContain('signingConfig signingConfigs.debug')
  })
  it('changes nothing else: the file is the same apart from the added block and the one line', () => {
    const root = folderWith(BUILD_GRADLE)
    patch(root)
    const before = BUILD_GRADLE.split('\n')
    const after = read(root, FILE).split('\n')
    expect(after.length).toBe(before.length + 10)
    const kept = after.filter((line) => before.includes(line))
    expect(kept.length).toBeGreaterThanOrEqual(before.length - 1)
  })
  it('says what it did', () => {
    const run = patch(folderWith(BUILD_GRADLE))
    expect(run.out).toContain('Patched')
  })
  it('writes no password and no path of a key into the file', () => {
    const root = folderWith(BUILD_GRADLE)
    patch(root)
    const added = read(root, FILE)
      .split('\n')
      .filter((line) => !BUILD_GRADLE.split('\n').includes(line))
      .join('\n')
    expect(added).not.toMatch(/Password\s+['"]/)
    expect(added).not.toContain('.keystore')
  })
})

describe('patch-signing: running it again and the shape of the file', () => {
  it('says that the file is already patched the second time, and changes nothing', () => {
    const root = folderWith(BUILD_GRADLE)
    patch(root)
    const once = read(root, FILE)
    const second = patch(root)
    expect(second.code).toBe(0)
    expect(second.out).toContain('Already patched')
    expect(read(root, FILE)).toBe(once)
  })
  it('keeps Windows line endings', () => {
    const root = folderWith(crlf(BUILD_GRADLE))
    expect(patch(root).code).toBe(0)
    const text = read(root, FILE)
    expect(text.split('\r\n').join('')).not.toContain('\n')
    expect(text).toContain('signingConfig signingConfigs.release')
  })
  it('keeps a missing newline at the end of the file as it is', () => {
    const root = folderWith(BUILD_GRADLE.trimEnd())
    expect(patch(root).code).toBe(0)
    expect(read(root, FILE).endsWith('}')).toBe(true)
  })
  it('is not confused by a brace or a quote in a string or in a comment', () => {
    const tricky = BUILD_GRADLE.replace(
      '    signingConfigs {\n',
      "    signingConfigs {\n        // a comment with two braces { { and a quote ' that is never closed\n",
    ).replace(
      "            keyPassword 'android'\n",
      '            keyPassword \'android\'\n            def odd = "a } brace in a string"\n',
    )
    const root = folderWith(tricky)
    expect(patch(root).code).toBe(0)
    const text = read(root, FILE)
    expect(text.match(/signingConfig signingConfigs\.release/g)).toHaveLength(1)
    expect(blockOf(text, /^\s*signingConfigs \{/).join('\n')).toContain('release {')
  })
})

describe('patch-signing: a file that is not shaped as expected is left alone, and the build must not go on', () => {
  function refused(text: string, message: string) {
    const root = folderWith(text)
    const run = patch(root)
    expect(run.code).toBe(1)
    expect(run.err).toContain(message)
    expect(run.err).toContain('Do not build a release')
    expect(read(root, FILE)).toBe(text)
  }
  it('refuses a file with no signingConfigs block', () => {
    refused(
      BUILD_GRADLE.replace(/ {4}signingConfigs \{[\s\S]*?\n {4}\}\n/, ''),
      'signingConfigs block',
    )
  })
  it('refuses a file with no release block in buildTypes', () => {
    refused(BUILD_GRADLE.replace('        release {\n', '        production {\n'), 'release block')
  })
  it('refuses a release block that does not sign with the debug key, because the template is not what was expected', () => {
    refused(
      BUILD_GRADLE.replace(
        '            signingConfig signingConfigs.debug\n            minifyEnabled',
        '            signingConfig signingConfigs.upload\n            minifyEnabled',
      ),
      'signingConfig signingConfigs.debug',
    )
  })
  it('refuses a file with two release blocks', () => {
    refused(
      BUILD_GRADLE.replace(
        '    buildTypes {\n',
        '    buildTypes {\n        release {\n            signingConfig signingConfigs.debug\n        }\n',
      ),
      'release block',
    )
  })
  it('refuses a file whose buildTypes block is not closed', () => {
    const cut = BUILD_GRADLE.slice(0, BUILD_GRADLE.indexOf('            minifyEnabled'))
    refused(cut, 'not closed')
  })
  it('refuses an empty file', () => {
    refused('', 'signingConfigs block')
  })
  it('refuses when there is no file, and says to run prebuild first', () => {
    const root = makeFolder()
    const run = runScript('patch-signing.mjs', ['--file', root + '/missing.gradle'])
    expect(run.code).toBe(1)
    expect(run.err).toContain('prebuild')
  })
})
