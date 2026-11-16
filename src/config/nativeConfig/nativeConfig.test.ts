/// <reference types="node" />
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import appJson from '../../../app.json'
import packageJson from '../../../package.json'

// The name of the camera package is written in two pieces, so that no file here holds it in one piece: a test below looks for the name in
// quotes in every source file, and a test file that held it would find itself.
const CAMERA = ['expo', 'camera'].join('-')
const VIBRATE = 'android.permission.VIBRATE'
const ROOT = process.cwd()

const expo = appJson.expo
const permissions: readonly string[] =
  (expo.android as unknown as { permissions?: string[] }).permissions ?? []

// The name of a plugin: a plugin is a name, or a list that starts with its name and goes on with its options.
function pluginName(entry: unknown): string {
  if (typeof entry === 'string') return entry
  if (!Array.isArray(entry)) return ''
  const [first] = entry as unknown[]
  return typeof first === 'string' ? first : ''
}
const pluginNames = (expo.plugins as unknown[]).map(pluginName)

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(path)
    return /\.(ts|tsx|js|jsx)$/.test(entry.name) ? [path] : []
  })
}
const files = sourceFiles(resolve(ROOT, 'src')).filter(
  (file) => !file.endsWith('nativeConfig.test.ts'),
)
const isTest = (file: string) => /\.test\.tsx?$/.test(file)
const source = (file: string) => readFileSync(file, 'utf8')

describe('the camera is gone', () => {
  it('has no plugin of the camera in app.json, which is what asked Android for the camera and the microphone', () => {
    expect(pluginNames).not.toContain(CAMERA)
  })
  it('keeps the plugins that the app needs', () => {
    expect(pluginNames).toContain('expo-router')
    expect(pluginNames).toContain('expo-splash-screen')
    expect(pluginNames).toContain('expo-secure-store')
  })
  it('has no text for the camera permission left in app.json', () => {
    expect(JSON.stringify(appJson)).not.toContain('cameraPermission')
  })
  it('is not a dependency', () => {
    expect(Object.keys(packageJson.dependencies)).not.toContain(CAMERA)
    expect(Object.keys(packageJson.devDependencies)).not.toContain(CAMERA)
  })
  it('is not in the lock file, which npm keeps in step with package.json', () => {
    const lock = resolve(ROOT, 'package-lock.json')
    if (existsSync(lock))
      expect(readFileSync(lock, 'utf8')).not.toContain('"node_modules/' + CAMERA + '"')
  })
  it('is not named in any source file', () => {
    const naming = files.filter((file) => {
      const text = source(file)
      return text.includes("'" + CAMERA + "'") || text.includes('"' + CAMERA + '"')
    })
    expect(naming).toEqual([])
  })
  it('has source files to look at', () => {
    expect(files.length).toBeGreaterThan(20)
  })
})

describe('the permissions of the manifest', () => {
  it('lists the permission to vibrate', () => {
    expect(permissions).toContain(VIBRATE)
  })
  it('lists only full names of Android permissions', () => {
    for (const permission of permissions)
      expect(permission).toMatch(/^android\.permission\.[A-Z_]+$/)
  })
  it('lists each permission once', () => {
    expect(new Set(permissions).size).toBe(permissions.length)
  })
  it('asks for no camera and no microphone', () => {
    expect(permissions).not.toContain('android.permission.CAMERA')
    expect(permissions).not.toContain('android.permission.RECORD_AUDIO')
  })
  it('has the permission wherever the app vibrates, because without it Android throws on the native side and the app closes', () => {
    const vibrating = files.filter((file) => !isTest(file) && source(file).includes('Vibration'))
    if (vibrating.length > 0) expect(permissions).toContain(VIBRATE)
  })
  it('vibrates on a scan: the scan feedback uses the vibration of React Native', () => {
    expect(source(resolve(ROOT, 'src/scan/scanFeedback.ts'))).toContain('Vibration')
  })
})
