// Raises the version of the app in one step: the version in app.json (what people see), the versionCode in app.json (what Android compares: it has to
// go up with every APK that reaches a device), and the version in package.json (kept equal to the first). Usage:
//   node tools/release/bump-version.mjs <major|minor|patch|x.y.z> [--root <folder>] [--dry-run]
// The files are edited as text, so that their formatting stays as it is. Nothing is written unless every check passes.
import fs from 'node:fs'
import path from 'node:path'
import { fail, flagValue, nextVersion, positionals, readText } from './shared.mjs'

const args = process.argv.slice(2)
const root = path.resolve(flagValue(args, '--root') ?? '.')
const dryRun = args.includes('--dry-run')
const [request] = positionals(args, ['--root'])
if (request === undefined)
  fail('Say what to raise: major, minor, patch, or a version such as 1.2.0.')

const appPath = path.join(root, 'app.json')
const packagePath = path.join(root, 'package.json')
for (const file of [appPath, packagePath]) {
  if (!fs.existsSync(file)) fail('Not found: ' + file)
}
const appText = readText(appPath)
const packageText = readText(packagePath)

const VERSION = /("version"\s*:\s*")([^"]*)(")/g
const CODE = /("versionCode"\s*:\s*)(\d+)/g

function only(text, pattern, what) {
  const found = [...text.matchAll(pattern)]
  if (found.length !== 1) fail('Expected one ' + what + ', found ' + found.length + '.')
  return found[0]
}

const appVersion = only(appText, VERSION, '"version" in app.json')
const appCode = only(appText, CODE, '"versionCode" in app.json (it is added by Phase 6.0)')
const packageVersion = only(packageText, VERSION, '"version" in package.json')
if (appVersion[2] !== packageVersion[2]) {
  fail(
    'The version in app.json (' +
      appVersion[2] +
      ') and in package.json (' +
      packageVersion[2] +
      ') are not equal. Make them equal first.',
  )
}
const next = nextVersion(appVersion[2], request)
if (next.error !== undefined) fail(next.error)
const code = Number(appCode[2]) + 1

const newApp = appText
  .replace(VERSION, (_all, before, _old, after) => before + next.version + after)
  .replace(CODE, (_all, before) => before + code)
const newPackage = packageText.replace(
  VERSION,
  (_all, before, _old, after) => before + next.version + after,
)

console.log('version      ' + appVersion[2] + ' -> ' + next.version)
console.log('versionCode  ' + appCode[2] + ' -> ' + code)
if (dryRun) {
  console.log('Dry run: nothing was written.')
} else {
  fs.writeFileSync(appPath, newApp)
  fs.writeFileSync(packagePath, newPackage)
  console.log('Written: app.json and package.json. Commit them, then run: npm run release:check')
}
