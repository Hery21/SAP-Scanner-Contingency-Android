import { readApiBaseUrl } from '../config/apiConfig/apiConfig'
import { REQUEST_TIMEOUT_MS, defaultApiDeps } from './defaultDeps'

describe('default API dependencies', () => {
  it('gives up on an attempt after 15 seconds', () => {
    expect(REQUEST_TIMEOUT_MS).toBe(15000)
    expect(defaultApiDeps.timeoutMs).toBe(15000)
  })

  it('reads the base URL from the API config', () => {
    expect(defaultApiDeps.readBaseUrl).toBe(readApiBaseUrl)
  })

  it('waits for the time it is given', async () => {
    const started = Date.now()
    await defaultApiDeps.sleep(30)
    expect(Date.now() - started).toBeGreaterThanOrEqual(25)
  })

  it('has a fetch to use', () => {
    expect(typeof defaultApiDeps.fetchImpl).toBe('function')
  })
})
