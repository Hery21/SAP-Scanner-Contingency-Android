import type { ScreenSpec } from '../../spec/types'
import { aprLoadingExample, aprLoadingTwo, aprState } from './menuBuilder.fixtures'
import type { BuilderState } from './model'
import {
  PULP_ACCESS,
  accessOf,
  containerPath,
  findCategory,
  findGroup,
  findScreen,
  namesAt,
  parseOptions,
  pathOf,
  sameSelection,
  screenIdOf,
  treeRows,
  type Selection,
} from './treeRows'

const category: Selection = { kind: 'category', id: 'apr' }
const group: Selection = { kind: 'group', path: ['apr', 'more'] }
const exampleScreen: Selection = { kind: 'screen', path: ['apr', 'loadingExample'] }
const twoScreen: Selection = { kind: 'screen', path: ['apr', 'more', 'loadingTwo'] }

describe('treeRows', () => {
  it('lists the category, then what is in it in the order of the menu, with the depth of each row', () => {
    const rows = treeRows(aprState)
    expect(rows.map((row) => row.kind)).toEqual(['category', 'screen', 'group', 'screen'])
    expect(rows.map((row) => row.depth)).toEqual([0, 1, 1, 2])
    expect(rows.map((row) => row.title)).toEqual(['APR', 'Loading Example', 'More', 'Loading Two'])
    expect(rows.map((row) => row.detail)).toEqual([
      'apr',
      'apr.loadingExample',
      'more',
      'apr.loadingTwo',
    ])
  })

  it('gives each row the selection that finds it again, and a key that no other row has', () => {
    const rows = treeRows(aprState)
    expect(rows.map((row) => row.selection)).toEqual([category, exampleScreen, group, twoScreen])
    expect(new Set(rows.map((row) => row.key)).size).toBe(rows.length)
  })

  it('lists every category, one after the other', () => {
    const two: BuilderState = [
      ...aprState,
      { id: 'apy', title: { en: 'APY', id: 'APY' }, children: [] },
    ]
    expect(treeRows(two).map((row) => row.detail)).toEqual([
      'apr',
      'apr.loadingExample',
      'more',
      'apr.loadingTwo',
      'apy',
    ])
    expect(treeRows([])).toEqual([])
  })
})

describe('selections', () => {
  it('says whether two selections are the same place', () => {
    expect(sameSelection(category, { kind: 'category', id: 'apr' })).toBe(true)
    expect(sameSelection(group, { kind: 'group', path: ['apr', 'more'] })).toBe(true)
    expect(sameSelection(category, { kind: 'category', id: 'apy' })).toBe(false)
    expect(sameSelection(group, twoScreen)).toBe(false)
    expect(sameSelection(exampleScreen, { kind: 'screen', path: ['apr', 'other'] })).toBe(false)
    expect(sameSelection(group, { kind: 'group', path: ['apr', 'more', 'inner'] })).toBe(false)
    expect(sameSelection(null, null)).toBe(true)
    expect(sameSelection(null, category)).toBe(false)
    expect(sameSelection(category, null)).toBe(false)
  })

  it('gives the path of a selection, and the id of the screen that a path names', () => {
    expect(pathOf(category)).toEqual(['apr'])
    expect(pathOf(twoScreen)).toEqual(['apr', 'more', 'loadingTwo'])
    expect(screenIdOf(['apr', 'more', 'loadingTwo'])).toBe('apr.loadingTwo')
    expect(screenIdOf(['apr', 'loadingExample'])).toBe('apr.loadingExample')
  })

  it('adds into a category, into a group, and next to a screen', () => {
    expect(containerPath(category)).toEqual(['apr'])
    expect(containerPath(group)).toEqual(['apr', 'more'])
    expect(containerPath(exampleScreen)).toEqual(['apr'])
    expect(containerPath(twoScreen)).toEqual(['apr', 'more'])
    expect(containerPath(null)).toBeNull()
  })
})

describe('finding things in the draft', () => {
  it('finds a category, a group and a screen by what a selection says', () => {
    expect(findCategory(aprState, 'apr')?.title.en).toBe('APR')
    expect(findGroup(aprState, ['apr', 'more'])?.title.en).toBe('More')
    expect(findScreen(aprState, ['apr', 'loadingExample'])).toEqual(aprLoadingExample)
    expect(findScreen(aprState, ['apr', 'more', 'loadingTwo'])).toEqual(aprLoadingTwo)
  })

  it('finds nothing for a place that is not there, or for a place of the wrong kind', () => {
    expect(findCategory(aprState, 'nope')).toBeNull()
    expect(findGroup(aprState, ['apr', 'nope'])).toBeNull()
    expect(findGroup(aprState, ['apr', 'loadingExample'])).toBeNull()
    expect(findGroup(aprState, ['nope', 'more'])).toBeNull()
    expect(findScreen(aprState, ['apr', 'more'])).toBeNull()
    expect(findScreen(aprState, ['apr', 'loadingTwo'])).toBeNull()
    expect(findScreen(aprState, ['apr', 'nope', 'loadingTwo'])).toBeNull()
  })

  it('lists the names that are taken in a place: the ids of its groups and the names of its screens', () => {
    expect(namesAt(aprState, ['apr'])).toEqual(['loadingExample', 'more'])
    expect(namesAt(aprState, ['apr', 'more'])).toEqual(['loadingTwo'])
    expect(namesAt(aprState, ['nope'])).toEqual([])
  })
})

describe('accessOf', () => {
  it('says "everyone" for a screen with no condition or an empty one, and "pulp" for the access of Pulp', () => {
    const base: ScreenSpec = { ...aprLoadingTwo }
    expect(accessOf(base)).toBe('everyone')
    expect(accessOf({ ...base, visibleWhen: [] })).toBe('everyone')
    expect(accessOf({ ...base, visibleWhen: PULP_ACCESS })).toBe('pulp')
    expect(accessOf(aprLoadingExample)).toBe('pulp')
  })

  it('says "custom" for any other condition', () => {
    expect(accessOf({ ...aprLoadingTwo, visibleWhen: [{ user: 'whCode', equals: 'B02' }] })).toBe(
      'custom',
    )
    expect(
      accessOf({
        ...aprLoadingTwo,
        visibleWhen: [PULP_ACCESS[0] ?? { user: 'whCode', equals: 'A01' }],
      }),
    ).toBe('custom')
  })
})

describe('parseOptions', () => {
  it('reads choices that are given with a ; between them and a | inside', () => {
    expect(parseOptions('A|Morning|Pagi; B|Night|Malam')).toEqual({
      ok: true,
      options: [
        { value: 'A', label: { en: 'Morning', id: 'Pagi' } },
        { value: 'B', label: { en: 'Night', id: 'Malam' } },
      ],
    })
  })

  it('takes a line break in place of a ;, and ignores the space around every part and the empty pieces', () => {
    const parsed = parseOptions('  A | Morning | Pagi \n\n B | Night | Malam ;; ')
    expect(parsed.ok && parsed.options.map((option) => option.value)).toEqual(['A', 'B'])
    expect(parsed.ok && parsed.options[0]?.label).toEqual({ en: 'Morning', id: 'Pagi' })
  })

  it('uses the English label again when there is no Indonesian one', () => {
    expect(parseOptions('A|Morning')).toEqual({
      ok: true,
      options: [{ value: 'A', label: { en: 'Morning', id: 'Morning' } }],
    })
    expect(parseOptions('A|Morning|')).toEqual({
      ok: true,
      options: [{ value: 'A', label: { en: 'Morning', id: 'Morning' } }],
    })
  })

  it('says what is wrong: nothing given, no value, no English label, a value twice', () => {
    const error = (text: string): string => {
      const parsed = parseOptions(text)
      return parsed.ok ? '' : parsed.error
    }
    expect(error('')).toContain('at least one choice')
    expect(error(' ; \n ')).toContain('at least one choice')
    expect(error('|Morning|Pagi')).toContain('has no value')
    expect(error('A')).toContain('The choice A has no English label')
    expect(error('A||Pagi')).toContain('The choice A has no English label')
    expect(error('A|One; A|Two')).toContain('Two choices have the value A')
  })
})
