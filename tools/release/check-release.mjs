// Looks at everything that a release build needs, before the build is started, and says what is missing. Usage:
//   node tools/release/check-release.mjs [--root <folder>] [--gradle-properties <file>] [--skip-signing]
// It stops with exit code 1 when anything FAILs. It never prints a password.
//   app.json and package.json      a version (x.y.z) that is the same in both, a versionCode, an Android package name
//   .env.production                an https address of the backend (or http to a private network address that app.json allows) that is not a placeholder, nothing but EXPO_PUBLIC_ variables, no mock
//   gradle.properties of the user  the four HANA_UPLOAD_* values of the upload key, and the keystore file, outside this repository
import fs from 'node:fs'
import os from 'node:os'
import { createRequire } from 'node:module'
import path from 'node:path'
import { flagValue, parseSemver } from './shared.mjs'

// The one rule for "a private network address", shared with the plugin that opens Android to it.
const { isPrivateIpv4 } = createRequire(import.meta.url)('../../plugins/withLanCleartext.js')

const args = process.argv.slice(2)
const root = path.resolve(flagValue(args, '--root') ?? '.')
const skipSigning = args.includes('--skip-signing')
const userGradleHome = process.env.GRADLE_USER_HOME ?? path.join(os.homedir(), '.gradle')
const propertiesFile = path.resolve(
  flagValue(args, '--gradle-properties') ?? path.join(userGradleHome, 'gradle.properties'),
)

let problems = 0
const ok = (text) => console.log('ok    ' + text)
const note = (text) => console.log('note  ' + text)
function bad(text, hint) {
  problems += 1
  console.log('FAIL  ' + text)
  if (hint !== undefined) console.log('      ' + hint)
}

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {
    return null
  }
}

// KEY=VALUE lines. Comments (# or !) and empty lines are skipped. The value is kept as it is written.
function readProperties(file) {
  const values = {}
  for (const raw of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const line = raw.trim()
    if (line === '' || line.startsWith('#') || line.startsWith('!')) continue
    const at = line.search(/[=:]/)
    if (at === -1) continue
    values[line.slice(0, at).trim()] = line.slice(at + 1).trim()
  }
  return values
}

// ---- the version
const app = readJson(path.join(root, 'app.json'))
const pkg = readJson(path.join(root, 'package.json'))
let versionText = '?'
let codeText = '?'
if (app === null || typeof app.expo !== 'object' || app.expo === null) {
  bad('app.json: not found, or not valid JSON')
} else {
  const { version, android } = app.expo
  versionText = String(version)
  if (typeof version === 'string' && parseSemver(version) !== null)
    ok('app.json: version ' + version)
  else
    bad(
      'app.json: version "' + String(version) + '" is not major.minor.patch',
      'Use npm run release:bump to set it.',
    )
  const code = android === undefined || android === null ? undefined : android.versionCode
  codeText = String(code)
  if (Number.isInteger(code) && code >= 1) ok('app.json: android.versionCode ' + code)
  else
    bad(
      'app.json: android.versionCode is missing or is not a whole number of at least 1',
      'Android compares it: it has to go up with every APK that reaches a device (npm run release:bump).',
    )
  const name = android === undefined || android === null ? undefined : android.package
  if (typeof name === 'string' && /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(name))
    ok('app.json: android.package ' + name)
  else bad('app.json: android.package is missing or is not a valid Android package name')
  if (pkg === null) bad('package.json: not found, or not valid JSON')
  else if (pkg.version === version) ok('package.json: version is the same')
  else
    bad(
      'package.json: version "' + String(pkg.version) + '" is not the version of app.json',
      'npm run release:bump keeps them equal.',
    )
}

// ---- the address of the backend
// The hosts that app.json opens to plain http: the options of the plugin withLanCleartext.
function allowedHosts() {
  const plugins = Array.isArray(app?.expo?.plugins) ? app.expo.plugins : []
  const entry = plugins.find((p) => Array.isArray(p) && /withLanCleartext/.test(String(p[0])))
  return Array.isArray(entry?.[1]?.hosts) ? entry[1].hosts : []
}
const envFile = path.join(root, '.env.production')
if (!fs.existsSync(envFile)) {
  bad(
    '.env.production: not found',
    'Copy docs/release/env.production.example to .env.production and set the address of the backend. A release build needs it.',
  )
} else {
  const values = {}
  for (const raw of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const line = raw.trim()
    if (line === '' || line.startsWith('#')) continue
    const at = line.indexOf('=')
    if (at === -1) continue
    values[line.slice(0, at).trim()] = line
      .slice(at + 1)
      .trim()
      .replace(/^["']|["']$/g, '')
  }
  const stray = Object.keys(values).filter((key) => !key.startsWith('EXPO_PUBLIC_'))
  if (stray.length === 0) ok('.env.production: only EXPO_PUBLIC_ variables')
  else
    bad(
      '.env.production: ' + stray.join(', ') + ' is not an EXPO_PUBLIC_ variable',
      'Anything in the file can be read by anyone who has the app. Never put a secret in it.',
    )
  if (String(values.EXPO_PUBLIC_API_MODE ?? '').toLowerCase() === 'mock')
    bad(
      '.env.production: EXPO_PUBLIC_API_MODE is mock',
      'A release build ignores it and is always live. Take the line out.',
    )
  let url = null
  try {
    url = new URL(values.EXPO_PUBLIC_API_URL ?? '')
  } catch {
    url = null
  }
  if (url === null) {
    bad('.env.production: EXPO_PUBLIC_API_URL is missing or is not an address')
  } else if (
    url.protocol !== 'https:' &&
    !(url.protocol === 'http:' && isPrivateIpv4(url.hostname))
  ) {
    bad(
      '.env.production: EXPO_PUBLIC_API_URL is not https',
      'Plain http is allowed only to a private network address (10.x, 172.16-31.x, 192.168.x).',
    )
  } else if (url.protocol === 'http:' && !allowedHosts().includes(url.hostname)) {
    bad(
      '.env.production: EXPO_PUBLIC_API_URL is http to ' +
        url.hostname +
        ', which the withLanCleartext hosts of app.json do not allow',
      'Add it to the hosts of the plugin withLanCleartext in app.json, or Android blocks every request from the app.',
    )
  } else if (url.username !== '' || url.password !== '' || url.search !== '' || url.hash !== '') {
    bad('.env.production: EXPO_PUBLIC_API_URL has a user name, a password, a query or a hash in it')
  } else if (/^(localhost|127\.0\.0\.1|10\.0\.2\.2|\[::1\])$/.test(url.hostname)) {
    bad(
      '.env.production: EXPO_PUBLIC_API_URL points at this computer (' + url.hostname + ')',
      'A phone cannot reach it.',
    )
  } else if (/\.invalid$|(^|\.)example\.(com|org|net)$/.test(url.hostname)) {
    bad(
      '.env.production: EXPO_PUBLIC_API_URL is still the placeholder (' + url.hostname + ')',
      'Set the real address of the backend.',
    )
  } else {
    ok(
      '.env.production: EXPO_PUBLIC_API_URL is ' +
        (url.protocol === 'https:' ? 'https' : 'http on a private network') +
        ', at ' +
        url.hostname,
    )
  }
}

// ---- the upload key
const REQUIRED = [
  'HANA_UPLOAD_STORE_FILE',
  'HANA_UPLOAD_STORE_PASSWORD',
  'HANA_UPLOAD_KEY_ALIAS',
  'HANA_UPLOAD_KEY_PASSWORD',
]
if (skipSigning) {
  note('signing: skipped (--skip-signing). Do not hand out an APK that was built like that.')
} else if (!fs.existsSync(propertiesFile)) {
  bad(
    'signing: ' + propertiesFile + ' not found',
    'Create it with the four HANA_UPLOAD_* values (docs/release/README.md, step 1).',
  )
} else {
  const values = readProperties(propertiesFile)
  const missing = REQUIRED.filter((key) => (values[key] ?? '') === '')
  if (missing.length > 0) {
    bad(
      'signing: ' + missing.join(', ') + ' missing in ' + propertiesFile,
      'docs/release/README.md, step 1.',
    )
  } else {
    ok('signing: the four HANA_UPLOAD_* values are set')
    const stored = values.HANA_UPLOAD_STORE_FILE
    // A backslash is an escape in a properties file: a pair of them is one backslash, and a single one is a mistake.
    if (stored.replace(/\\\\/g, '').includes('\\')) {
      bad(
        'signing: HANA_UPLOAD_STORE_FILE has a single backslash',
        'In a properties file a backslash is an escape. Write the path with forward slashes: C:/Keys/hana-upload.keystore',
      )
    } else {
      const unescaped = stored.replace(/\\\\/g, '\\')
      const keystore = path.resolve(unescaped)
      const relative = path.relative(root, keystore)
      const inside = relative !== '' && !relative.startsWith('..') && !path.isAbsolute(relative)
      if (!path.isAbsolute(unescaped))
        bad(
          'signing: HANA_UPLOAD_STORE_FILE is not an absolute path',
          'Gradle would read it relative to android/app.',
        )
      else if (!fs.existsSync(keystore))
        bad('signing: the keystore file does not exist: ' + keystore)
      else if (inside)
        bad(
          'signing: the keystore is inside this repository: ' + keystore,
          'Keep it outside, and back it up. It must never be committed.',
        )
      else ok('signing: the keystore file exists, outside this repository')
    }
  }
}

// ---- the generated project (information only: release:android generates and patches it)
const generated = path.join(root, 'android', 'app', 'build.gradle')
if (fs.existsSync(generated)) {
  if (fs.readFileSync(generated, 'utf8').includes('hana-release-signing'))
    note('android/app/build.gradle is patched for release signing')
  else
    note(
      'android/app/build.gradle is not patched yet: npm run release:android generates it again and patches it',
    )
}

console.log('')
if (problems === 0) {
  console.log('Ready to build release ' + versionText + ' (versionCode ' + codeText + ').')
  process.exit(0)
}
console.log(
  problems + ' problem' + (problems === 1 ? '' : 's') + '. Fix them, then run this check again.',
)
process.exit(1)
