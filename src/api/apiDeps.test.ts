import { createAppApiDeps } from './apiDeps'
import { defaultApiDeps } from './defaultDeps'

describe('createAppApiDeps', () => {
  it('gives the real client in live mode: the very same object as before, so nothing that knows it changes', () => {
    expect(createAppApiDeps('live')).toBe(defaultApiDeps)
  })
  it('gives the mock client in mock mode', () => {
    const deps = createAppApiDeps('mock')
    expect(deps).not.toBe(defaultApiDeps)
    expect(deps.fetchImpl).not.toBe(defaultApiDeps.fetchImpl)
  })
  it('needs no address in mock mode, where the real client would need one', () => {
    expect(createAppApiDeps('mock').readBaseUrl().ok).toBe(true)
  })
  it('keeps the timeout of one attempt the same in both modes, so that the mock behaves like the real thing', () => {
    expect(createAppApiDeps('mock').timeoutMs).toBe(defaultApiDeps.timeoutMs)
  })
})
