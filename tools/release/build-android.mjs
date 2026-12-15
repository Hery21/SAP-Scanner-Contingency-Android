// Builds the release APK in one go, in the order that matters. Usage:
//   node tools/release/build-android.mjs [--root <folder>] [--dry-run] [--skip-check]
//   1. check the release setup (check-release.mjs). It stops here when anything is missing.
//   2. generate the Android project: npx expo prebuild --platform android --clean --no-install
//   3. patch the release signing into it (patch-signing.mjs). prebuild --clean deletes the patch, so it is done every time.
//   4. build: gradlew :app:assembleRelease, run inside android/ (Gradle needs to be started there)
//   5. look at the APK: its size, its SHA-256, and its signature with apksigner when it is found. It stops when the APK is signed with the DEBUG key.
// --dry-run prints the steps and runs nothing. Stop npx expo start before a build.
import { spawnSync } from 'node:child_process'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { fail, flagValue } from './shared.mjs'

const args = process.argv.slice(2)
const root = path.resolve(flagValue(args, '--root') ?? '.')
const dryRun = args.includes('--dry-run')
const skipCheck = args.includes('--skip-check')
const here = path.dirname(fileURLToPath(import.meta.url))
const androidDir = path.join(root, 'android')
const apk = path.join(androidDir, 'app', 'build', 'outputs', 'apk', 'release', 'app-release.apk')
const quote = (text) => '"' + text + '"'
const gradle = process.platform === 'win32' ? 'gradlew.bat' : './gradlew'

// The release APK is for the Zebra MC3300x only (arm64, Android 11), and shrunk. Debug builds keep every processor type.
const sizeFlags = [
  '-PreactNativeArchitectures=arm64-v8a',
  '-Pandroid.enableMinifyInReleaseBuilds=true',
  '-Pandroid.enableShrinkResourcesInReleaseBuilds=true',
].join(' ')

// Expo reads .env.local before .env.production, so a developer's own address would end up in the release. A variable in the environment beats every file.
const productionEnv = path.join(root, '.env.production')
const apiUrl = fs.existsSync(productionEnv)
  ? /^EXPO_PUBLIC_API_URL=["']?([^"'\r\n]*)/m.exec(fs.readFileSync(productionEnv, 'utf8'))?.[1]
  : undefined
const buildEnv = { ...process.env, ...(apiUrl ? { EXPO_PUBLIC_API_URL: apiUrl } : {}) }
if (apiUrl) console.log('Backend address of this build, from .env.production: ' + apiUrl)

const steps = []
if (!skipCheck) {
  steps.push({
    title: 'check the release setup',
    cwd: root,
    command:
      quote(process.execPath) +
      ' ' +
      quote(path.join(here, 'check-release.mjs')) +
      ' --root ' +
      quote(root),
  })
}
steps.push({
  title: 'generate the Android project',
  cwd: root,
  command: 'npx expo prebuild --platform android --clean --no-install',
})
steps.push({
  title: 'sign releases with the upload key',
  cwd: root,
  command:
    quote(process.execPath) +
    ' ' +
    quote(path.join(here, 'patch-signing.mjs')) +
    ' --file ' +
    quote(path.join(androidDir, 'app', 'build.gradle')),
})
steps.push({
  title: 'build the release APK',
  cwd: androidDir,
  command: gradle + ' :app:assembleRelease --no-daemon --stacktrace ' + sizeFlags,
})

for (const [at, step] of steps.entries()) {
  console.log('\n== ' + (at + 1) + '/' + steps.length + ' ' + step.title)
  console.log('   ' + step.command + '   (in ' + step.cwd + ')')
  if (dryRun) continue
  const result = spawnSync(step.command, {
    cwd: step.cwd,
    stdio: 'inherit',
    shell: true,
    env: buildEnv,
  })
  if (result.status !== 0)
    fail(
      '"' + step.title + '" failed (exit ' + String(result.status) + '). No release APK was made.',
    )
}
if (dryRun) {
  console.log('\nDry run: nothing was run.')
  process.exit(0)
}

// ---- look at the APK
if (!fs.existsSync(apk)) fail('The build finished, but there is no APK at ' + apk)
const bytes = fs.readFileSync(apk)
console.log('\nRelease APK: ' + apk)
console.log('size:        ' + (bytes.length / (1024 * 1024)).toFixed(1) + ' MB')
console.log('SHA-256:     ' + crypto.createHash('sha256').update(bytes).digest('hex'))

// The newest apksigner of the Android SDK, from ANDROID_HOME, ANDROID_SDK_ROOT or android/local.properties.
function findApksigner() {
  let sdk = process.env.ANDROID_HOME ?? process.env.ANDROID_SDK_ROOT
  const local = path.join(androidDir, 'local.properties')
  if (sdk === undefined && fs.existsSync(local)) {
    const line = fs
      .readFileSync(local, 'utf8')
      .split(/\r?\n/)
      .find((text) => text.startsWith('sdk.dir'))
    if (line !== undefined)
      sdk = line
        .slice(line.indexOf('=') + 1)
        .trim()
        .replace(/\\:/g, ':')
        .replace(/\\\\/g, '\\')
  }
  if (sdk === undefined) return null
  const tools = path.join(sdk, 'build-tools')
  if (!fs.existsSync(tools)) return null
  const versions = fs
    .readdirSync(tools)
    .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))
  for (const version of versions) {
    const candidate = path.join(
      tools,
      version,
      process.platform === 'win32' ? 'apksigner.bat' : 'apksigner',
    )
    if (fs.existsSync(candidate)) return candidate
  }
  return null
}

const apksigner = findApksigner()
if (apksigner === null) {
  console.log('\napksigner was not found (set ANDROID_HOME). Look at the signature by hand:')
  console.log('   apksigner verify --print-certs ' + quote(apk))
} else {
  const result = spawnSync(quote(apksigner) + ' verify --print-certs ' + quote(apk), {
    shell: true,
    encoding: 'utf8',
  })
  console.log('\n' + result.stdout)
  if (result.status !== 0) fail('apksigner does not accept the APK:\n' + result.stderr)
  if (/Android Debug/i.test(result.stdout))
    fail(
      'The APK is signed with the DEBUG key. Do not hand it out. Check HANA_UPLOAD_* in gradle.properties (npm run release:check).',
    )
  console.log('The signature is valid and it is not the debug key.')
}
