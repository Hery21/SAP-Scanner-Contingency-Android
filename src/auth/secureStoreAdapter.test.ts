import { createSecureStoreAdapter, type SecureStoreLike } from './secureStoreAdapter'
import { SESSION_KEY } from './sessionStore'

function fakeStore(): SecureStoreLike & { values: Map<string, string> } {
  const values = new Map<string, string>()
  return {
    values,
    getItemAsync: jest.fn((key: string) => Promise.resolve(values.get(key) ?? null)),
    setItemAsync: jest.fn((key: string, value: string) => {
      values.set(key, value)
      return Promise.resolve()
    }),
    deleteItemAsync: jest.fn((key: string) => {
      values.delete(key)
      return Promise.resolve()
    }),
  }
}

describe('SecureStore adapter', () => {
  it('reads nothing when nothing is stored', async () => {
    expect(await createSecureStoreAdapter(fakeStore()).read()).toBeNull()
  })

  it('writes under the session key and reads it back', async () => {
    const store = fakeStore()
    const adapter = createSecureStoreAdapter(store)
    await adapter.write('a value')
    expect(store.setItemAsync).toHaveBeenCalledWith(SESSION_KEY, 'a value')
    expect(await adapter.read()).toBe('a value')
    expect(store.getItemAsync).toHaveBeenCalledWith(SESSION_KEY)
  })

  it('deletes the key on clear', async () => {
    const store = fakeStore()
    const adapter = createSecureStoreAdapter(store)
    await adapter.write('a value')
    await adapter.clear()
    expect(store.deleteItemAsync).toHaveBeenCalledWith(SESSION_KEY)
    expect(await adapter.read()).toBeNull()
  })

  it('lets a failure of the native store reach the caller, which decides what to do', async () => {
    const store = fakeStore()
    store.setItemAsync = jest.fn(() => Promise.reject(new Error('value too large')))
    await expect(createSecureStoreAdapter(store).write('x')).rejects.toThrow('value too large')
  })
})
