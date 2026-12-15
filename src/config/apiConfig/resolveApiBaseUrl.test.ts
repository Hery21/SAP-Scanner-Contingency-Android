import { resolveApiBaseUrl, type ApiConfigProblem } from './resolveApiBaseUrl'

type Input = Parameters<typeof resolveApiBaseUrl>[0]

// Development on the web unless a test says otherwise.
function resolve(rawUrl: string | undefined, options: Partial<Omit<Input, 'rawUrl'>> = {}) {
  return resolveApiBaseUrl({ rawUrl, platform: 'web', development: true, ...options })
}

function accepted(baseUrl: string) {
  return { ok: true, baseUrl }
}

function rejected(problem: ApiConfigProblem) {
  return { ok: false, problem }
}

describe('resolveApiBaseUrl: a valid URL', () => {
  const valid: [string, string][] = [
    ['http://localhost:8003', 'http://localhost:8003'],
    ['https://localhost:8002', 'https://localhost:8002'],
    ['http://localhost', 'http://localhost'],
    ['http://192.168.1.20:8003', 'http://192.168.1.20:8003'],
    ['http://my_pc:8003', 'http://my_pc:8003'],
    ['http://[::1]:8003', 'http://[::1]:8003'],
    ['  http://localhost:8003  ', 'http://localhost:8003'],
    ['http://localhost:8003/', 'http://localhost:8003'],
    ['http://localhost:8003///', 'http://localhost:8003'],
    ['https://example.com/hana/', 'https://example.com/hana'],
    ['HTTPS://API.Example.COM/Hana', 'https://api.example.com/Hana'],
    ['http://localhost:08003', 'http://localhost:8003'],
  ]

  it.each(valid)('accepts %p as %p in development', (rawUrl, baseUrl) => {
    expect(resolve(rawUrl)).toEqual(accepted(baseUrl))
  })

  it.each(valid)('gives the same answer when %p is resolved a second time', (rawUrl) => {
    const first = resolve(rawUrl)
    if (!first.ok) throw new Error('expected an accepted URL')
    expect(resolve(first.baseUrl)).toEqual(first)
  })

  it('accepts https in a release build, with a port and a path', () => {
    expect(resolve('https://api.example.com:8443/hana/', { development: false })).toEqual(
      accepted('https://api.example.com:8443/hana'),
    )
  })

  it('ends without a slash, so a path that starts with a slash can be added', () => {
    const result = resolve('https://example.com/hana/')
    if (!result.ok) throw new Error('expected an accepted URL')
    expect(result.baseUrl + '/api/mobile/auth/login').toBe(
      'https://example.com/hana/api/mobile/auth/login',
    )
  })
})

describe('resolveApiBaseUrl: the Android emulator in development', () => {
  const android = { platform: 'android', development: true }

  it.each([
    ['http://localhost:8003', 'http://10.0.2.2:8003'],
    ['http://127.0.0.1:8003', 'http://10.0.2.2:8003'],
    ['https://LOCALHOST:8002/api/', 'https://10.0.2.2:8002/api'],
    ['http://localhost', 'http://10.0.2.2'],
  ])('rewrites the loopback host of %p to %p', (rawUrl, baseUrl) => {
    expect(resolve(rawUrl, android)).toEqual(accepted(baseUrl))
  })

  it.each([
    'http://192.168.1.20:8003',
    'http://10.0.2.2:8003',
    'http://localhost.example.com:8003',
    'http://my-localhost:8003',
    'https://api.example.com',
  ])('leaves the host of %p alone', (rawUrl) => {
    const result = resolve(rawUrl, android)
    if (!result.ok) throw new Error('expected an accepted URL')
    expect(result.baseUrl).toBe(rawUrl.replace(/\/+$/, ''))
  })

  it.each(['web', 'ios'])('keeps localhost on %s', (platform) => {
    expect(resolve('http://localhost:8003', { platform })).toEqual(
      accepted('http://localhost:8003'),
    )
  })

  it('keeps localhost in a release build', () => {
    expect(resolve('https://localhost:8002', { platform: 'android', development: false })).toEqual(
      accepted('https://localhost:8002'),
    )
  })
})

describe('resolveApiBaseUrl: a URL that is rejected', () => {
  const cases: [string | undefined, ApiConfigProblem][] = [
    [undefined, 'MISSING'],
    ['', 'MISSING'],
    ['   ', 'MISSING'],
    ['localhost:8003', 'NOT_A_URL'],
    ['api.example.com', 'NOT_A_URL'],
    ['not a url', 'NOT_A_URL'],
    ['javascript:alert(1)', 'NOT_A_URL'],
    ['http://', 'NOT_A_URL'],
    ['http://:8003', 'NOT_A_URL'],
    ['http://local host:8003', 'NOT_A_URL'],
    ['http://host/a b', 'NOT_A_URL'],
    ['http://-bad:80', 'NOT_A_URL'],
    ['http://host:', 'NOT_A_URL'],
    ['http://host:0', 'NOT_A_URL'],
    ['http://host:99999', 'NOT_A_URL'],
    ['ftp://host', 'UNSUPPORTED_PROTOCOL'],
    ['ws://host:80', 'UNSUPPORTED_PROTOCOL'],
    ['file:///tmp/x', 'UNSUPPORTED_PROTOCOL'],
    ['capacitor://localhost', 'UNSUPPORTED_PROTOCOL'],
    ['http://user:secret@localhost:8003', 'HAS_CREDENTIALS'],
    ['https://user@host', 'HAS_CREDENTIALS'],
    ['http://@host', 'HAS_CREDENTIALS'],
    ['http://localhost:8003?x=1', 'HAS_QUERY_OR_HASH'],
    ['http://localhost:8003/?', 'HAS_QUERY_OR_HASH'],
    ['http://localhost:8003/#top', 'HAS_QUERY_OR_HASH'],
    ['https://example.com/api?key=abc', 'HAS_QUERY_OR_HASH'],
  ]

  it.each(cases)('rejects %p as %s', (rawUrl, problem) => {
    expect(resolve(rawUrl)).toEqual(rejected(problem))
  })

  it.each(['http://localhost:8003', 'http://api.example.com', 'HTTP://API.EXAMPLE.COM'])(
    'rejects http in a release build: %p',
    (rawUrl) => {
      expect(resolve(rawUrl, { development: false })).toEqual(rejected('INSECURE_IN_PRODUCTION'))
    },
  )

  it.each([
    'http://10.1.2.3:8888',
    'http://172.16.0.1',
    'http://172.20.63.27:8888',
    'http://172.31.255.255',
    'http://192.168.1.20:8003/api/',
  ])('accepts http to a private network address in a release build: %p', (rawUrl) => {
    expect(resolve(rawUrl, { development: false }).ok).toBe(true)
  })

  it.each([
    'http://172.15.0.1',
    'http://172.32.0.1',
    'http://192.169.0.1',
    'http://11.0.0.1',
    'http://8.8.8.8',
    'http://10.0.0.256',
    'http://010.0.0.1',
    'http://10.0.0.1.example.com',
    'http://localhost:8888',
  ])('still rejects http to an address that is not on a private network: %p', (rawUrl) => {
    expect(resolve(rawUrl, { development: false })).toEqual(rejected('INSECURE_IN_PRODUCTION'))
  })

  it('checks the protocol before the credentials', () => {
    expect(resolve('ftp://user:secret@host')).toEqual(rejected('UNSUPPORTED_PROTOCOL'))
  })

  it('checks the credentials before the query and before the release rule', () => {
    const rawUrl = 'http://user:secret@host?x=1'
    expect(resolve(rawUrl, { development: false })).toEqual(rejected('HAS_CREDENTIALS'))
  })

  it('checks the query before the release rule', () => {
    expect(resolve('http://host?x=1', { development: false })).toEqual(
      rejected('HAS_QUERY_OR_HASH'),
    )
  })

  it('never carries the text it was given, so a password in a URL is not repeated', () => {
    const result = resolve('http://user:secret@localhost:8003')
    expect(JSON.stringify(result)).not.toContain('secret')
    expect(Object.keys(result).sort()).toEqual(['ok', 'problem'])
  })
})
