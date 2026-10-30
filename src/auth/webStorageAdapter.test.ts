import { SESSION_KEY } from './sessionStore'
import {
  createWebStorageAdapter,
  getBrowserStorage,
  type WebStorageLike,
} from './webStorageAdapter'

function fakeWebStorage(): WebStorageLike & { values: Map<string, string> } {
  const values = new Map<string, string>()
  return {
    values,
    getItem: jest.fn((key: string) => values.get(key) ?? null),
    setItem: jest.fn((key: string, value: string) => {
      values.set(key, value)
    }),
    removeItem: jest.fn((key: string) => {
      values.delete(key)
    }),
  }
}

describe('web storage adapter', () => {
  it('reads nothing when nothing is stored', async () => {
    expect(await createWebStorageAdapter(() => fakeWebStorage()).read()).toBeNull()
  })

  it('writes under the session key and reads it back', async () => {
    const storage = fakeWebStorage()
    const adapter = createWebStorageAdapter(() => storage)
    await adapter.write('a value')
    expect(storage.setItem).toHaveBeenCalledWith(SESSION_KEY, 'a value')
    expect(await adapter.read()).toBe('a value')
    expect(storage.getItem).toHaveBeenCalledWith(SESSION_KEY)
  })

  it('removes the session key on clear, and nothing else', async () => {
    const storage = fakeWebStorage()
    storage.values.set('another-key', 'keep me')
    const adapter = createWebStorageAdapter(() => storage)
    await adapter.write('a value')
    await adapter.clear()
    expect(storage.removeItem).toHaveBeenCalledWith(SESSION_KEY)
    expect(await adapter.read()).toBeNull()
    expect(storage.values.get('another-key')).toBe('keep me')
  })

  it('fails with an error when there is no storage, for the store to handle', async () => {
    const adapter = createWebStorageAdapter(() => undefined)
    await expect(adapter.read()).rejects.toThrow()
    await expect(adapter.write('x')).rejects.toThrow()
    await expect(adapter.clear()).rejects.toThrow()
  })

  it('fails with an error when the browser refuses the storage, such as a blocked site', async () => {
    const adapter = createWebStorageAdapter(() => {
      throw new Error('The operation is insecure.')
    })
    await expect(adapter.read()).rejects.toThrow()
  })

  it('fails with an error when the storage is full', async () => {
    const storage = fakeWebStorage()
    storage.setItem = jest.fn(() => {
      throw new Error('The quota has been exceeded.')
    })
    await expect(createWebStorageAdapter(() => storage).write('x')).rejects.toThrow()
  })

  it('asks for the storage on every call, so a storage that appears later is used', async () => {
    const storage = fakeWebStorage()
    let available: WebStorageLike | undefined
    const adapter = createWebStorageAdapter(() => available)
    await expect(adapter.write('x')).rejects.toThrow()
    available = storage
    await adapter.write('x')
    expect(storage.values.get(SESSION_KEY)).toBe('x')
  })

  it('finds the browser storage without throwing', () => {
    expect(() => getBrowserStorage()).not.toThrow()
  })
})
