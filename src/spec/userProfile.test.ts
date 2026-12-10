import { MENU, SCREENS } from '../modules/registry'
import { holds, visibleMenu } from './engine'
import type { MenuNode } from './types'
import { LOADING_FLAG, userProfileOf } from './userProfile'

const ids = (node: MenuNode | null): string[] =>
  node === null ? [] : [node.id, ...(node.children ?? []).flatMap(ids)]

describe('userProfileOf', () => {
  it('copies the warehouse code and the location', () => {
    expect(userProfileOf({ whCode: 'A01', whLoc: 'L01', loading: true })).toMatchObject({
      whCode: 'A01',
      whLoc: 'L01',
    })
  })
  it('turns a loading flag that is true into X, the text that MasterUser holds', () => {
    expect(userProfileOf({ whCode: 'A01', whLoc: 'L01', loading: true }).loading).toBe('X')
    expect(LOADING_FLAG).toBe('X')
  })
  it('turns a loading flag that is false into nothing', () => {
    expect(userProfileOf({ whCode: 'A01', whLoc: 'L01', loading: false }).loading).toBe('')
  })
  it('has exactly the keys that a profile has', () => {
    expect(Object.keys(userProfileOf({ whCode: '', whLoc: '', loading: false })).sort()).toEqual([
      'loading',
      'whCode',
      'whLoc',
    ])
  })
  it('does not change what it is given', () => {
    const user = { whCode: 'A01', whLoc: 'L01', loading: true }
    userProfileOf(user)
    expect(user).toEqual({ whCode: 'A01', whLoc: 'L01', loading: true })
  })
})

describe('the flag and the rules of the screens', () => {
  const conditions = SCREENS.flatMap((screen) => screen.visibleWhen ?? []).filter(
    (condition) => condition.user === 'loading',
  )
  it('is the value that the screens ask for, so that the flag of the API can open them', () => {
    expect(conditions.length).toBeGreaterThan(0)
    for (const condition of conditions) expect(condition.equals).toBe(LOADING_FLAG)
  })
  it('opens the Pulp menu for a user of warehouse A01 who may load', () => {
    const shown = visibleMenu(MENU, userProfileOf({ whCode: 'A01', whLoc: 'L01', loading: true }))
    expect(ids(shown).slice(0, 5)).toEqual([
      'home',
      'pulp',
      'loadingIwi',
      'loadingLcrBreakbulk',
      'loadingLcrContainer',
    ])
  })
  it('does not open Pulp for a user who may not load, although the warehouse is A01', () => {
    const shown = visibleMenu(MENU, userProfileOf({ whCode: 'A01', whLoc: 'L01', loading: false }))
    expect(ids(shown)).not.toContain('pulp')
  })
  it('does not open Pulp for a user of another warehouse, who may load', () => {
    const shown = visibleMenu(MENU, userProfileOf({ whCode: 'B02', whLoc: 'L09', loading: true }))
    expect(ids(shown)).not.toContain('pulp')
  })
  it('gives a profile that holds the conditions of every screen, for the user of its warehouse', () => {
    for (const screen of SCREENS) {
      const whCode = screen.visibleWhen?.find((condition) => condition.user === 'whCode')?.equals
      const profile = userProfileOf({ whCode: whCode ?? 'A01', whLoc: 'L01', loading: true })
      expect(holds(screen.visibleWhen, profile)).toBe(true)
    }
  })
})
