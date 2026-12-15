/// <reference types="node" />
import { join } from 'node:path'
import {
  APP_JSON,
  ENV_PRODUCTION,
  PACKAGE_JSON,
  cleanUp,
  forward,
  makeFolder,
  runScript,
  write,
} from './releaseTestSupport'

afterEach(cleanUp)

const PASSWORDS = ['secret-store-pw', 'secret-key-pw']

function properties(keystore: string): string {
  return [
    '# the upload key',
    'HANA_UPLOAD_STORE_FILE=' + keystore,
    'HANA_UPLOAD_STORE_PASSWORD=' + PASSWORDS[0],
    'HANA_UPLOAD_KEY_ALIAS=hana-upload',
    'HANA_UPLOAD_KEY_PASSWORD=' + PASSWORDS[1],
    '',
  ].join('\n')
}

// A project that is ready, and a folder outside it with the key and the gradle.properties. Anything can be replaced, or left out with null.
function setup(
  files: Record<string, string | null> = {},
  makeProperties: (keystore: string) => string = properties,
) {
  const root = makeFolder({
    'app.json': APP_JSON,
    'package.json': PACKAGE_JSON,
    '.env.production': ENV_PRODUCTION,
    ...files,
  })
  const keys = makeFolder({ 'hana.keystore': 'a keystore' })
  const keystore = forward(join(keys, 'hana.keystore'))
  write(keys, 'gradle.properties', makeProperties(keystore))
  return { root, keys, keystore, file: join(keys, 'gradle.properties') }
}
const check = (s: ReturnType<typeof setup>, extra: string[] = []) =>
  runScript('check-release.mjs', ['--root', s.root, '--gradle-properties', s.file, ...extra])
const failing = (run: { out: string }) =>
  run.out.split('\n').filter((line) => line.startsWith('FAIL'))

describe('check-release: a project that is ready', () => {
  it('passes, says which release it is, and exits 0', () => {
    const run = check(setup())
    expect(run.code).toBe(0)
    expect(failing(run)).toEqual([])
    expect(run.out).toContain('Ready to build release 1.0.0 (versionCode 1)')
  })
  it('says ok for each thing that it looked at', () => {
    const run = check(setup())
    for (const text of [
      'app.json: version 1.0.0',
      'android.versionCode 1',
      'android.package com.rapp.hana_contigency',
      'package.json: version is the same',
      'only EXPO_PUBLIC_ variables',
      'is https, at hana.mycompany.co.id',
      'the four HANA_UPLOAD_* values',
      'the keystore file exists, outside this repository',
    ]) {
      expect(run.out).toContain(text)
    }
  })
  it('finds gradle.properties in the Gradle user home when it is not told where it is', () => {
    const s = setup()
    const run = runScript('check-release.mjs', ['--root', s.root], { GRADLE_USER_HOME: s.keys })
    expect(run.code).toBe(0)
  })
  it('accepts a quoted address and an address with a path', () => {
    const run = check(
      setup({ '.env.production': 'EXPO_PUBLIC_API_URL="https://hana.mycompany.co.id/api"\n' }),
    )
    expect(run.code).toBe(0)
  })
  it('never prints a password, whether it passes or not', () => {
    const good = check(setup())
    const bad = check(setup({ '.env.production': null }))
    for (const text of [good.out + good.err, bad.out + bad.err]) {
      for (const password of PASSWORDS) expect(text).not.toContain(password)
    }
  })
})

describe('check-release: a password is never printed, also when something about the key is wrong', () => {
  it('prints none when a value is missing, when the keystore is missing, and when the path is wrong', () => {
    const runs = [
      check(
        setup({}, (keystore) =>
          properties(keystore).replace('HANA_UPLOAD_KEY_ALIAS=hana-upload', ''),
        ),
      ),
      check(
        setup({}, (keystore) => properties(keystore.replace('hana.keystore', 'gone.keystore'))),
      ),
      check(setup({}, () => properties('keys/hana.keystore'))),
      check(setup({}, () => properties('C:\\Keys\\hana.keystore'))),
    ]
    for (const run of runs) {
      expect(run.code).toBe(1)
      for (const password of PASSWORDS) expect(run.out + run.err).not.toContain(password)
    }
  })
})

describe('check-release: the version', () => {
  it.each([
    [
      'a version that is not major.minor.patch',
      { 'app.json': APP_JSON.replace('"version": "1.0.0"', '"version": "1.0"') },
      'is not major.minor.patch',
    ],
    [
      'no versionCode',
      { 'app.json': APP_JSON.replace('      "versionCode": 1,\n', '') },
      'versionCode',
    ],
    [
      'a versionCode of 0',
      { 'app.json': APP_JSON.replace('"versionCode": 1', '"versionCode": 0') },
      'versionCode',
    ],
    [
      'a versionCode that is a text',
      { 'app.json': APP_JSON.replace('"versionCode": 1', '"versionCode": "1"') },
      'versionCode',
    ],
    [
      'a package name with a hyphen',
      { 'app.json': APP_JSON.replace('hana_contigency', 'hana-contigency') },
      'android.package',
    ],
    [
      'a package.json with another version',
      { 'package.json': PACKAGE_JSON.replace('1.0.0', '1.0.1') },
      'is not the version of app.json',
    ],
    ['no app.json', { 'app.json': null }, 'app.json: not found'],
    ['an app.json that is not JSON', { 'app.json': '{ not json' }, 'not valid JSON'],
  ] as [string, Record<string, string | null>, string][])(
    'fails for %s',
    (_name, files, message) => {
      const run = check(setup(files))
      expect(run.code).toBe(1)
      expect(failing(run).join('\n')).toContain(message)
    },
  )
})

describe('check-release: the address of the backend', () => {
  it.each([
    ['no .env.production', null, 'not found'],
    [
      'an address that is not https and not on a private network',
      'EXPO_PUBLIC_API_URL=http://hana.mycompany.co.id\n',
      'is not https',
    ],
    [
      'plain http to a private address, when app.json does not allow it',
      'EXPO_PUBLIC_API_URL=http://172.20.63.27:8888\n',
      'withLanCleartext',
    ],
    ['no address', '# nothing\n', 'missing or is not an address'],
    [
      'something that is not an address',
      'EXPO_PUBLIC_API_URL=hana\n',
      'missing or is not an address',
    ],
    ['localhost', 'EXPO_PUBLIC_API_URL=https://localhost:8002\n', 'this computer'],
    ['the address of the emulator host', 'EXPO_PUBLIC_API_URL=https://10.0.2.2\n', 'this computer'],
    [
      'the placeholder of the example file',
      'EXPO_PUBLIC_API_URL=https://api.example.invalid\n',
      'placeholder',
    ],
    ['example.com', 'EXPO_PUBLIC_API_URL=https://api.example.com\n', 'placeholder'],
    [
      'a user name and a password in the address',
      'EXPO_PUBLIC_API_URL=https://user:pw@hana.mycompany.co.id\n',
      'user name',
    ],
    [
      'a query in the address',
      'EXPO_PUBLIC_API_URL=https://hana.mycompany.co.id/?a=1\n',
      'a query',
    ],
    [
      'a variable that is not EXPO_PUBLIC_',
      'EXPO_PUBLIC_API_URL=https://hana.mycompany.co.id\nSECRET_TOKEN=abc\n',
      'SECRET_TOKEN is not an EXPO_PUBLIC_ variable',
    ],
    [
      'the mock mode',
      'EXPO_PUBLIC_API_URL=https://hana.mycompany.co.id\nEXPO_PUBLIC_API_MODE=mock\n',
      'EXPO_PUBLIC_API_MODE is mock',
    ],
  ] as [string, string | null, string][])('fails for %s', (_name, env, message) => {
    const run = check(setup({ '.env.production': env }))
    expect(run.code).toBe(1)
    expect(failing(run).join('\n')).toContain(message)
  })
  it('accepts plain http to a private address when app.json lists that address in withLanCleartext', () => {
    const appJson = APP_JSON.replace(
      '    "android": {',
      '    "plugins": [["./plugins/withLanCleartext.js", { "hosts": ["172.20.63.27"] }]],\n    "android": {',
    )
    const run = check(
      setup({
        'app.json': appJson,
        '.env.production': 'EXPO_PUBLIC_API_URL=http://172.20.63.27:8888\n',
      }),
    )
    expect(run.code).toBe(0)
    expect(run.out).toContain('http on a private network')
  })
  it('accepts the live mode written out', () => {
    const run = check(
      setup({
        '.env.production':
          'EXPO_PUBLIC_API_URL=https://hana.mycompany.co.id\nEXPO_PUBLIC_API_MODE=live\n',
      }),
    )
    expect(run.code).toBe(0)
  })
})

describe('check-release: the upload key', () => {
  it('fails when gradle.properties does not exist', () => {
    const s = setup()
    const run = runScript('check-release.mjs', [
      '--root',
      s.root,
      '--gradle-properties',
      join(s.keys, 'nothing.properties'),
    ])
    expect(run.code).toBe(1)
    expect(failing(run).join('\n')).toContain('not found')
  })
  it('names each of the four values that is missing', () => {
    const run = check(setup({}, (keystore) => 'HANA_UPLOAD_STORE_FILE=' + keystore + '\n'))
    expect(run.code).toBe(1)
    const text = failing(run).join('\n')
    for (const name of [
      'HANA_UPLOAD_STORE_PASSWORD',
      'HANA_UPLOAD_KEY_ALIAS',
      'HANA_UPLOAD_KEY_PASSWORD',
    ])
      expect(text).toContain(name)
    expect(text).not.toContain('HANA_UPLOAD_STORE_FILE,')
  })
  it('counts a value that is empty as missing', () => {
    const run = check(setup({}, (keystore) => properties(keystore).replace('hana-upload', '')))
    expect(failing(run).join('\n')).toContain('HANA_UPLOAD_KEY_ALIAS')
  })
  it('fails for a path with a single backslash, which a properties file reads as an escape', () => {
    const run = check(setup({}, () => properties('C:\\Keys\\hana.keystore')))
    expect(run.code).toBe(1)
    expect(failing(run).join('\n')).toContain('single backslash')
  })
  it('does not call a doubled backslash a mistake, because it is how a backslash is written in a properties file', () => {
    const run = check(setup({}, () => properties('C:\\\\Keys\\\\hana.keystore')))
    expect(run.out).not.toContain('single backslash')
  })
  it('fails for a path that is not absolute, which Gradle would read from android/app', () => {
    const run = check(setup({}, () => properties('keys/hana.keystore')))
    expect(failing(run).join('\n')).toContain('not an absolute path')
  })
  it('fails when the keystore file does not exist', () => {
    const run = check(
      setup({}, (keystore) => properties(keystore.replace('hana.keystore', 'gone.keystore'))),
    )
    expect(failing(run).join('\n')).toContain('does not exist')
  })
  it('fails when the keystore is inside the repository, where it could be committed', () => {
    const root = makeFolder({
      'app.json': APP_JSON,
      'package.json': PACKAGE_JSON,
      '.env.production': ENV_PRODUCTION,
      'keys/hana.keystore': 'a keystore',
    })
    const home = makeFolder()
    write(home, 'gradle.properties', properties(forward(join(root, 'keys', 'hana.keystore'))))
    const run = runScript('check-release.mjs', [
      '--root',
      root,
      '--gradle-properties',
      join(home, 'gradle.properties'),
    ])
    expect(run.code).toBe(1)
    expect(failing(run).join('\n')).toContain('inside this repository')
  })
  it('is skipped with --skip-signing, and says that such an APK must not be handed out', () => {
    const s = setup({}, () => '')
    const run = check(s, ['--skip-signing'])
    expect(run.code).toBe(0)
    expect(run.out).toContain('Do not hand out')
  })
})

describe('check-release: what it says at the end', () => {
  it('counts the problems', () => {
    const run = check(
      setup({
        '.env.production': null,
        'app.json': APP_JSON.replace('      "versionCode": 1,\n', ''),
      }),
    )
    expect(run.out).toContain('2 problems')
  })
  it('says problem and not problems for one', () => {
    const run = check(setup({ '.env.production': null }))
    expect(run.out).toContain('1 problem.')
  })
  it('says what to do about each problem', () => {
    const run = check(setup({ '.env.production': null }))
    expect(run.out).toContain('docs/release/env.production.example')
  })
  it('says whether the generated Android project is patched, when there is one', () => {
    const s = setup({ 'android/app/build.gradle': 'android {}\n' })
    expect(check(s).out).toContain('is not patched yet')
    const patched = setup({ 'android/app/build.gradle': '// hana-release-signing\n' })
    expect(check(patched).out).toContain('is patched for release signing')
  })
})
