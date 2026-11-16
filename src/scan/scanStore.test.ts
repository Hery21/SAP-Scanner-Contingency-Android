import { MAX_STORED_SCANS, createScanStore } from './scanStore'

describe('createScanStore', () => {
  it('has no scan at first', () => {
    expect(createScanStore().getScans()).toEqual([])
  })
  it('keeps 200 scans, which is a shift and not a phone that slows down', () => {
    expect(MAX_STORED_SCANS).toBe(200)
  })
  it('adds a scan with its code and its time, and a number', () => {
    const store = createScanStore()
    store.add('A', 1000)
    expect(store.getScans()).toEqual([{ id: 1, code: 'A', scannedAt: 1000 }])
  })
  it('puts the newest scan first', () => {
    const store = createScanStore()
    store.add('A', 1000)
    store.add('B', 2000)
    expect(store.getScans().map((scan) => scan.code)).toEqual(['B', 'A'])
  })
  it('numbers each scan, so that the same code twice is two scans', () => {
    const store = createScanStore()
    store.add('A', 1000)
    store.add('A', 2000)
    expect(store.getScans().map((scan) => scan.id)).toEqual([2, 1])
  })
  it('keeps only the newest scans when there are too many, and forgets the oldest', () => {
    const store = createScanStore(3)
    for (let n = 1; n <= 5; n += 1) store.add('C' + n, n)
    expect(store.getScans().map((scan) => scan.code)).toEqual(['C5', 'C4', 'C3'])
  })
  it('keeps numbering after it has forgotten scans, so that no two scans share a number', () => {
    const store = createScanStore(2)
    for (let n = 1; n <= 4; n += 1) store.add('C' + n, n)
    expect(store.getScans().map((scan) => scan.id)).toEqual([4, 3])
  })
  it('gives the same list again until something is added, which a screen needs to know that nothing changed', () => {
    const store = createScanStore()
    store.add('A', 1)
    expect(store.getScans()).toBe(store.getScans())
  })
  it('gives a new list after a scan is added, and leaves the old list as it was', () => {
    const store = createScanStore()
    store.add('A', 1)
    const before = store.getScans()
    store.add('B', 2)
    expect(store.getScans()).not.toBe(before)
    expect(before.map((scan) => scan.code)).toEqual(['A'])
  })
})

describe('createScanStore: following it', () => {
  it('tells a listener once for each scan that is added', () => {
    const store = createScanStore()
    const listener = jest.fn()
    store.subscribe(listener)
    store.add('A', 1)
    store.add('B', 2)
    expect(listener).toHaveBeenCalledTimes(2)
  })
  it('tells a listener after the list has changed, not before', () => {
    const store = createScanStore()
    let seen = -1
    store.subscribe(() => {
      seen = store.getScans().length
    })
    store.add('A', 1)
    expect(seen).toBe(1)
  })
  it('tells every listener', () => {
    const store = createScanStore()
    const first = jest.fn()
    const second = jest.fn()
    store.subscribe(first)
    store.subscribe(second)
    store.add('A', 1)
    expect(first).toHaveBeenCalledTimes(1)
    expect(second).toHaveBeenCalledTimes(1)
  })
  it('stops telling a listener that has unsubscribed, and goes on telling the others', () => {
    const store = createScanStore()
    const gone = jest.fn()
    const stays = jest.fn()
    const unsubscribe = store.subscribe(gone)
    store.subscribe(stays)
    unsubscribe()
    store.add('A', 1)
    expect(gone).not.toHaveBeenCalled()
    expect(stays).toHaveBeenCalledTimes(1)
  })
  it('is not upset when a listener unsubscribes while it is being told', () => {
    const store = createScanStore()
    const second = jest.fn()
    const unsubscribe = store.subscribe(() => unsubscribe())
    store.subscribe(second)
    store.add('A', 1)
    expect(second).toHaveBeenCalledTimes(1)
  })
  it('does not tell a listener that was added while the others were being told, until the next scan', () => {
    const store = createScanStore()
    const late = jest.fn()
    let added = false
    store.subscribe(() => {
      if (!added) {
        added = true
        store.subscribe(late)
      }
    })
    store.add('A', 1)
    expect(late).not.toHaveBeenCalled()
    store.add('B', 2)
    expect(late).toHaveBeenCalledTimes(1)
  })
  it('keeps a store of its own for each createScanStore', () => {
    const one = createScanStore()
    const other = createScanStore()
    one.add('A', 1)
    expect(other.getScans()).toEqual([])
  })
})
