// Small helpers for the release scripts in this folder. Nothing here touches the network.
import fs from 'node:fs'

// major.minor.patch, with no leading zeros and nothing after it.
const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/

export function parseSemver(text) {
  const match = SEMVER.exec(text)
  if (match === null) return null
  return { major: Number(match[1]), minor: Number(match[2]), patch: Number(match[3]) }
}

export function formatSemver(version) {
  return version.major + '.' + version.minor + '.' + version.patch
}

export function compareSemver(a, b) {
  return a.major - b.major || a.minor - b.minor || a.patch - b.patch
}

// The version that a request asks for: major, minor or patch (one step up, and the lower numbers back to 0), or a full x.y.z that is higher than the
// current one. It gives { version } or { error }.
export function nextVersion(currentText, request) {
  const current = parseSemver(currentText)
  if (current === null)
    return { error: 'The current version "' + currentText + '" is not major.minor.patch.' }
  if (request === 'major')
    return { version: formatSemver({ major: current.major + 1, minor: 0, patch: 0 }) }
  if (request === 'minor')
    return { version: formatSemver({ major: current.major, minor: current.minor + 1, patch: 0 }) }
  if (request === 'patch')
    return { version: formatSemver({ ...current, patch: current.patch + 1 }) }
  const wanted = parseSemver(request)
  if (wanted === null)
    return { error: '"' + request + '" is not major, minor, patch, or a version such as 1.2.3.' }
  if (compareSemver(wanted, current) <= 0) {
    return {
      error: 'The version ' + request + ' is not higher than the current ' + currentText + '.',
    }
  }
  return { version: request }
}

export function readText(file) {
  return fs.readFileSync(file, 'utf8')
}

export function eolOf(text) {
  return text.includes('\r\n') ? '\r\n' : '\n'
}

// The value after a flag such as --root, or undefined.
export function flagValue(args, name) {
  const index = args.indexOf(name)
  return index === -1 ? undefined : args[index + 1]
}

// The arguments that are neither a flag nor the value of a flag that takes one.
export function positionals(args, flagsWithValue) {
  const found = []
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index]
    if (flagsWithValue.includes(arg)) index += 1
    else if (!arg.startsWith('--')) found.push(arg)
  }
  return found
}

// Says what is wrong and stops. Nothing has been written when this is called.
export function fail(message) {
  console.error('release: ' + message)
  process.exit(1)
}
