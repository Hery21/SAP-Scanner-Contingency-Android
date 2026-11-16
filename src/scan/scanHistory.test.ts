import { rememberScan } from './scanHistory'

const fresh = () => new Map<string, number>()

describe('rememberScan: a code that is new', () => {
  it('says that it was not scanned before, with null', () => {
    expect(rememberScan(fresh(), 'A', 1000)).toBeNull()
  })
  it('remembers it, with the time of the scan', () => {
    const history = fresh()
    rememberScan(history, 'A', 1000)
    expect(history.get('A')).toBe(1000)
  })
  it('keeps codes apart: a code is new although another one was scanned', () => {
    const history = fresh()
    rememberScan(history, 'A', 1000)
    expect(rememberScan(history, 'B', 2000)).toBeNull()
  })
})

describe('rememberScan: a code that was scanned before', () => {
  it('gives the time of the earlier scan', () => {
    const history = fresh()
    rememberScan(history, 'A', 1000)
    expect(rememberScan(history, 'A', 5000)).toBe(1000)
  })
  it('gives the time of the most recent earlier scan when it was scanned more than once', () => {
    const history = fresh()
    rememberScan(history, 'A', 1000)
    rememberScan(history, 'A', 2000)
    expect(rememberScan(history, 'A', 3000)).toBe(2000)
  })
  it('remembers the new time, for the next time', () => {
    const history = fresh()
    rememberScan(history, 'A', 1000)
    rememberScan(history, 'A', 5000)
    expect(history.get('A')).toBe(5000)
  })
  it('gives a time of 0 as a time, and not as nothing', () => {
    const history = fresh()
    rememberScan(history, 'A', 0)
    expect(rememberScan(history, 'A', 10)).toBe(0)
  })
  it('does not forget a code because many other codes came after it', () => {
    const history = fresh()
    rememberScan(history, 'FIRST', 1)
    for (let n = 0; n < 200; n += 1) rememberScan(history, 'OTHER-' + n, n + 2)
    expect(rememberScan(history, 'FIRST', 999)).toBe(1)
  })
  it('compares the codes exactly: letter case, leading zeros and spaces make a different code', () => {
    const history = fresh()
    rememberScan(history, 'ab', 1)
    rememberScan(history, '007', 2)
    rememberScan(history, 'A', 3)
    expect(rememberScan(history, 'AB', 10)).toBeNull()
    expect(rememberScan(history, '7', 11)).toBeNull()
    expect(rememberScan(history, ' A', 12)).toBeNull()
  })
  it('does not change the code that it is given', () => {
    const history = fresh()
    rememberScan(history, ' A ', 1)
    expect(history.has(' A ')).toBe(true)
    expect(history.has('A')).toBe(false)
  })
})
