import { createDraftStore, createMemoryDraftAdapter, type Draft } from './draftStore'

const DRAFT: Draft = {
  values: { plant: '5100', quantity: '3' },
  batches: ['B001', 'B002'],
  scannedAt: { B001: 1, B002: 2 },
  key: { value: 'key-1', body: '{}' },
}

describe('the draft store', () => {
  it('gives back what was saved, for that user and screen only', async () => {
    const store = createDraftStore(createMemoryDraftAdapter())
    await store.save('E1', 'pulp.loadingIwi', DRAFT)
    expect(await store.load('E1', 'pulp.loadingIwi')).toEqual(DRAFT)
    expect(await store.load('E2', 'pulp.loadingIwi')).toBeNull()
    expect(await store.load('E1', 'apr.loadingIwi')).toBeNull()
  })
  it('keeps the number of a document that was posted unseen', async () => {
    const store = createDraftStore(createMemoryDraftAdapter())
    await store.save('E1', 's', { ...DRAFT, posted: 'IWI1' })
    expect((await store.load('E1', 's'))?.posted).toBe('IWI1')
  })
  it.each([
    ['not JSON', '{'],
    ['another version', '{"v":0}'],
    ['batches that are not text', JSON.stringify({ v: 1, draft: { ...DRAFT, batches: [1] } })],
    ['values that are not text', JSON.stringify({ v: 1, draft: { ...DRAFT, values: { a: 1 } } })],
    ['half a key', JSON.stringify({ v: 1, draft: { ...DRAFT, key: { value: 'k' } } })],
  ])('removes a file that is %s', async (_what, text) => {
    const adapter = createMemoryDraftAdapter()
    const store = createDraftStore(adapter)
    await store.save('E1', 's', DRAFT)
    await adapter.write('E1.s', text)
    expect(await store.load('E1', 's')).toBeNull()
    expect(await adapter.read('E1.s')).toBeNull()
  })
  it('never throws when the storage fails', async () => {
    const fail = () => Promise.reject(new Error('disk'))
    const store = createDraftStore({
      read: fail,
      write: fail,
      remove: fail,
      removeStartingWith: fail,
    })
    await expect(store.save('E1', 's', DRAFT)).resolves.toBeUndefined()
    await expect(store.load('E1', 's')).resolves.toBeNull()
    await expect(store.clear('E1', 's')).resolves.toBeUndefined()
    await expect(store.clearUser('E1')).resolves.toBeUndefined()
  })
  it("clears one draft, or all of one user and nobody else's", async () => {
    const store = createDraftStore(createMemoryDraftAdapter())
    const users = ['E1', 'E10', 'E1.x']
    for (const user of users) await store.save(user, 'a', DRAFT)
    await store.save('E1', 'b', DRAFT)
    await store.clear('E1', 'a')
    expect(await store.load('E1', 'a')).toBeNull()
    expect(await store.load('E1', 'b')).not.toBeNull()
    await store.save('E1', 'a', DRAFT)
    await store.clearUser('E1')
    expect(await store.load('E1', 'a')).toBeNull()
    expect(await store.load('E1', 'b')).toBeNull()
    expect(await store.load('E10', 'a')).not.toBeNull()
    expect(await store.load('E1.x', 'a')).not.toBeNull()
  })
})
