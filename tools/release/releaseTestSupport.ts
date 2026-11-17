/// <reference types="node" />
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

// Helpers for the tests of the release scripts (tools/release). Nothing in the app imports this file. The tests run the scripts for real, with the node
// that runs the tests, in folders that they make and remove.

const SCRIPTS = resolve(process.cwd(), 'tools/release')

export type Run = { code: number | null; out: string; err: string }

// Runs one of the release scripts. env adds to the environment of the test.
export function runScript(script: string, args: string[], env: Record<string, string> = {}): Run {
  const result = spawnSync(process.execPath, [join(SCRIPTS, script), ...args], {
    encoding: 'utf8',
    env: { ...process.env, ...env },
  })
  return { code: result.status, out: result.stdout, err: result.stderr }
}

const made: string[] = []

// A folder with the files that are given (the name inside the folder, and the text). A file whose text is null is not made.
export function makeFolder(files: Record<string, string | null> = {}): string {
  const folder = mkdtempSync(join(tmpdir(), 'hana-release-'))
  made.push(folder)
  for (const [name, text] of Object.entries(files)) {
    if (text === null) continue
    const file = join(folder, name)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, text)
  }
  return folder
}

// Removes every folder that makeFolder made. The tests call it after each test.
export function cleanUp(): void {
  for (const folder of made.splice(0)) rmSync(folder, { recursive: true, force: true })
}

export const read = (folder: string, name: string): string =>
  readFileSync(join(folder, name), 'utf8')
export const write = (folder: string, name: string, text: string): void =>
  writeFileSync(join(folder, name), text)
export const forward = (path: string): string => path.split('\\').join('/')
export const crlf = (text: string): string => text.split('\n').join('\r\n')

// The files of a small project, formatted as the real ones are (an inline array in app.json, which a rewrite with JSON.stringify would spread out).
export const APP_JSON = [
  '{',
  '  "expo": {',
  '    "name": "HANA Contigency",',
  '    "version": "1.0.0",',
  '    "android": {',
  '      "package": "com.rapp.hana_contigency",',
  '      "versionCode": 1,',
  '      "permissions": ["android.permission.VIBRATE"]',
  '    }',
  '  }',
  '}',
  '',
].join('\n')

export const PACKAGE_JSON = [
  '{',
  '  "name": "css-hana_contigency-mobile",',
  '  "version": "1.0.0",',
  '  "dependencies": {',
  '    "expo": "~57.0.31"',
  '  }',
  '}',
  '',
].join('\n')

export const ENV_PRODUCTION = '# release\nEXPO_PUBLIC_API_URL=https://hana.mycompany.co.id\n'

// The shape of the build.gradle that "expo prebuild" writes (the template of React Native 0.71 and later): the release build type signs with the debug key.
export const BUILD_GRADLE = [
  'apply plugin: "com.android.application"',
  'apply plugin: "com.facebook.react"',
  '',
  'react {',
  '    entryFile = file(["node", "-e", "require(\'expo/scripts/resolveAppEntry\')", projectRoot].execute(null, rootDir).text.trim())',
  '}',
  '',
  'android {',
  "    namespace 'com.rapp.hana_contigency'",
  '    defaultConfig {',
  "        applicationId 'com.rapp.hana_contigency'",
  '        versionCode 1',
  '        versionName "1.0.0"',
  '    }',
  '    signingConfigs {',
  '        debug {',
  "            storeFile file('debug.keystore')",
  "            storePassword 'android'",
  "            keyAlias 'androiddebugkey'",
  "            keyPassword 'android'",
  '        }',
  '    }',
  '    buildTypes {',
  '        debug {',
  '            signingConfig signingConfigs.debug',
  '        }',
  '        release {',
  '            // Caution! In production, you need to generate your own keystore file.',
  '            // see https://reactnative.dev/docs/signed-apk-android.',
  '            signingConfig signingConfigs.debug',
  '            minifyEnabled enableProguardInReleaseBuilds',
  '            proguardFiles getDefaultProguardFile("proguard-android.txt"), "proguard-rules.pro"',
  '        }',
  '    }',
  '}',
  '',
].join('\n')
