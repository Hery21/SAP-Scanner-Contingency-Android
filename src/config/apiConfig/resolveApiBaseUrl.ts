// Turns the raw value of EXPO_PUBLIC_API_URL into the base URL of the backend, or says what is wrong with it.
// Pure: no environment, no platform module, no network. The paths of the API (api/openapi.yaml) are added to the base URL.

export type ApiConfigProblem =
  | 'MISSING'
  | 'NOT_A_URL'
  | 'UNSUPPORTED_PROTOCOL'
  | 'HAS_CREDENTIALS'
  | 'HAS_QUERY_OR_HASH'
  | 'INSECURE_IN_PRODUCTION'

// Only the kind of problem is returned, never the text that was given: it may hold a password.
export type ApiBaseUrlResult =
  { ok: true; baseUrl: string } | { ok: false; problem: ApiConfigProblem }

export type ApiBaseUrlInput = {
  rawUrl: string | undefined
  platform: string
  development: boolean
}

// scheme://authority path ?query #hash
const URL_PARTS = /^([a-z][a-z0-9+.-]*):\/\/([^/?#]*)([^?#]*)(\?[^#]*)?(#.*)?$/i
// A host name, an IPv4 address or a bracketed IPv6 address, then an optional port.
const HOST_AND_PORT = /^(\[[0-9a-f:.]+\]|[a-z0-9_](?:[a-z0-9_.-]*[a-z0-9_])?)(?::(\d{1,5}))?$/i

// From the Android emulator the computer that runs the dev server is 10.0.2.2. localhost there is the emulator itself.
const ANDROID_EMULATOR_HOST = '10.0.2.2'
const LOOPBACK_HOSTS: ReadonlySet<string> = new Set(['localhost', '127.0.0.1'])

// 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16. The same rule as plugins/withLanCleartext.js, which cannot be imported from the app.
const OCTET = '(25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)'
const IPV4 = new RegExp(`^${OCTET}\\.${OCTET}\\.${OCTET}\\.${OCTET}$`)
function isPrivateIpv4(host: string): boolean {
  const match = IPV4.exec(host)
  if (match === null) return false
  const [a, b] = [Number(match[1]), Number(match[2])]
  return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)
}

function rejected(problem: ApiConfigProblem): ApiBaseUrlResult {
  return { ok: false, problem }
}

export function resolveApiBaseUrl({
  rawUrl,
  platform,
  development,
}: ApiBaseUrlInput): ApiBaseUrlResult {
  const text = rawUrl?.trim() ?? ''
  if (text === '') return rejected('MISSING')

  const match = URL_PARTS.exec(text)
  if (match === null || /\s/.test(text)) return rejected('NOT_A_URL')

  const scheme = (match[1] ?? '').toLowerCase()
  const authority = match[2] ?? ''
  const path = match[3] ?? ''

  if (scheme !== 'http' && scheme !== 'https') return rejected('UNSUPPORTED_PROTOCOL')
  if (authority.includes('@')) return rejected('HAS_CREDENTIALS')
  if (match[4] !== undefined || match[5] !== undefined) return rejected('HAS_QUERY_OR_HASH')

  const hostAndPort = HOST_AND_PORT.exec(authority)
  if (hostAndPort === null) return rejected('NOT_A_URL')
  const host = (hostAndPort[1] ?? '').toLowerCase()
  const port = hostAndPort[2]
  if (port !== undefined && (Number(port) < 1 || Number(port) > 65535)) return rejected('NOT_A_URL')

  // A release build allows https, and http only to a private network address (an internal tool on the company wifi, as the legacy app did).
  // Android still has to allow that host: plugins/withLanCleartext.js names it in the network security config.
  if (scheme === 'http' && !development && !isPrivateIpv4(host))
    return rejected('INSECURE_IN_PRODUCTION')

  const reachableHost =
    platform === 'android' && development && LOOPBACK_HOSTS.has(host) ? ANDROID_EMULATOR_HOST : host
  const portPart = port === undefined ? '' : ':' + String(Number(port))
  return { ok: true, baseUrl: scheme + '://' + reachableHost + portPart + path.replace(/\/+$/, '') }
}
