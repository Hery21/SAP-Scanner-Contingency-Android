import { COLUMNS, floorBounds, project, rowsOf, slotsOf } from './floorGeometry'

describe('floorGeometry', () => {
  it('has 5 columns and as many rows as the batches need', () => {
    expect(COLUMNS).toBe(5)
    expect(rowsOf(20)).toBe(4)
    expect(rowsOf(21)).toBe(5)
    expect(rowsOf(1)).toBe(1)
  })
  it('makes a bale of each slot that was scanned, marks the next one, and leaves the rest empty', () => {
    const states = slotsOf(7, 3).map((slot) => slot.state)
    expect(states).toEqual(['bale', 'bale', 'bale', 'next', 'empty', 'empty', 'empty'])
  })
  it('has no next slot when every batch is in, and a next slot of the first when none is', () => {
    expect(slotsOf(3, 3).every((slot) => slot.state === 'bale')).toBe(true)
    expect(slotsOf(3, 0).map((slot) => slot.state)).toEqual(['next', 'empty', 'empty'])
  })
  it('puts the slots in rows of five, from the back', () => {
    const slots = slotsOf(7, 0)
    expect([slots[4]!.col, slots[4]!.row]).toEqual([4, 0])
    expect([slots[5]!.col, slots[5]!.row]).toEqual([0, 1])
  })
  it('projects as isometric: right and down on the screen, up for height', () => {
    expect(project([0, 0, 0])).toEqual([0, 0])
    expect(project([10, 0, 0])).toEqual([8.66, 5])
    expect(project([0, 10, 0])).toEqual([-8.66, 5])
    expect(project([0, 0, 10])).toEqual([0, -10])
  })
  it('has bounds that grow with the rows', () => {
    expect(floorBounds(20).height).toBeGreaterThan(floorBounds(5).height)
    expect(floorBounds(5).width).toBeGreaterThan(0)
  })
})
