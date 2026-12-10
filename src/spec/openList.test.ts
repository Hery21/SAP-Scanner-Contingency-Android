import { acceptScan, isComplete, targetOf } from './engine'
import { lookup } from './fields'
import type { ScanList } from './types'

const OPEN: ScanList = {
  mode: 'scan',
  input: { id: 'batch', label: { en: 'Batch', id: 'Batch' }, lookup: lookup.batchByPlant },
}

describe('a scan list with no target', () => {
  it('has no number to reach', () => {
    expect(targetOf(OPEN, { quantity: '3' })).toBeNull()
  })
  it('takes any number of batches and is never done by itself', () => {
    expect(acceptScan(OPEN, {}, ['B001', 'B002'], 'B003', true)).toEqual({
      kind: 'added',
      batches: ['B001', 'B002', 'B003'],
      done: false,
    })
  })
  it('can be saved from one batch', () => {
    expect(isComplete(OPEN, {}, [])).toBe(false)
    expect(isComplete(OPEN, {}, ['B001'])).toBe(true)
  })
})
