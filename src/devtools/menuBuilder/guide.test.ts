import { F } from '../../spec/fields'
import type { FieldDef } from '../../spec/types'
import {
  CARD_NAMES,
  childrenOf,
  cardOf,
  describeField,
  homeTiles,
  idFromTitle,
  locateProblem,
  suggestTitle,
  takenLoadingTypes,
  type BaseTile,
} from './guide'
import { aprLoadingExample, aprLoadingTwo, aprState } from './menuBuilder.fixtures'
import type { BuilderState } from './model'
import { treeRows } from './treeRows'

const t = (en: string): { en: string; id: string } => ({ en, id: en })

describe('idFromTitle', () => {
  it('writes a title as the code name that the files of the builder use', () => {
    expect(idFromTitle('Loading Example')).toBe('loadingExample')
    expect(idFromTitle('Loading IWI')).toBe('loadingIwi')
    expect(idFromTitle('Loading LCR Container')).toBe('loadingLcrContainer')
  })

  it('gives the ids of the icons for the names of the tiles that say "not available yet"', () => {
    expect(idFromTitle('APR')).toBe('apr')
    expect(idFromTitle('APR SMG')).toBe('aprSmg')
    expect(idFromTitle('BIN TO BIN')).toBe('binToBin')
    expect(idFromTitle('IHP')).toBe('ihp')
  })

  it('leaves out what is not a letter or a digit, and starts with a letter', () => {
    expect(idFromTitle("  Operator's shift! ")).toBe('operatorSShift')
    expect(idFromTitle('Loading 2')).toBe('loading2')
    expect(idFromTitle('2nd Floor')).toBe('ndFloor')
    expect(idFromTitle('123')).toBe('')
    expect(idFromTitle('')).toBe('')
    expect(idFromTitle('---')).toBe('')
  })

  it('gives a code name that the id rule of the builder accepts, for any title that gives one', () => {
    for (const title of ['Loading Example', 'APR SMG', 'a', 'Ticket No.', 'x y z', 'Muat Baru']) {
      expect(idFromTitle(title)).toMatch(/^[a-z][A-Za-z0-9]*$/)
    }
  })
})

describe('homeTiles', () => {
  const base: BaseTile[] = [
    { id: 'pulp', title: t('Pulp'), kind: 'handwritten' },
    { id: 'apr', title: t('APR'), kind: 'builder' },
    { id: 'aprSmg', title: t('APR SMG'), kind: 'soon' },
    { id: 'apy', title: t('APY'), kind: 'soon' },
  ]
  const ids = (tiles: BaseTile[]): string[] => tiles.map((tile) => tile.id + ':' + tile.kind)

  it('keeps the tiles in the order of the menu, the draft in the place of the tile with its id', () => {
    expect(ids(homeTiles(base, aprState))).toEqual([
      'pulp:handwritten',
      'apr:builder',
      'aprSmg:soon',
      'apy:soon',
    ])
  })

  it('shows the title of the draft, not the one that the menu had', () => {
    const renamed: BuilderState = [
      { ...(aprState[0] ?? { id: 'apr', children: [] }), title: t('Receiving') },
    ]
    expect(homeTiles(base, renamed)[1]?.title.en).toBe('Receiving')
  })

  it('takes a tile that says "not available yet" over when the draft has a category with its id', () => {
    const draft: BuilderState = [...aprState, { id: 'aprSmg', title: t('APR SMG'), children: [] }]
    expect(ids(homeTiles(base, draft))).toEqual([
      'pulp:handwritten',
      'apr:builder',
      'aprSmg:builder',
      'apy:soon',
    ])
  })

  it('puts a category that has no tile at the end', () => {
    const draft: BuilderState = [...aprState, { id: 'fresh', title: t('Fresh'), children: [] }]
    expect(ids(homeTiles(base, draft)).slice(-1)).toEqual(['fresh:builder'])
  })

  it('leaves out a tile that the builder made and the draft took out, and never takes out a tile written by hand', () => {
    expect(ids(homeTiles(base, []))).toEqual(['pulp:handwritten', 'aprSmg:soon', 'apy:soon'])
    expect(homeTiles([], [])).toEqual([])
  })
})

describe('describeField', () => {
  const words = (field: FieldDef): string => describeField(field)

  it('says what a text box is, with numbers only, a start value, and a check of the server', () => {
    expect(words(F.transId)).toBe('Text box')
    expect(words(F.sloc)).toBe('Text box, numbers only, starts as 1201')
    expect(words(F.material)).toBe('Text box, checked with the server (material)')
  })

  it('says where the choices of a dropdown come from', () => {
    expect(words(F.whCode)).toBe('Dropdown, filled from the signed-in user (whCode)')
    expect(words(F.specialGrade)).toBe('Dropdown, list from the server (specialGrade)')
    expect(words(F.plant)).toBe('Dropdown with 3 choices')
    expect(
      words({
        id: 'one',
        kind: 'select',
        label: t('One'),
        options: { from: 'static', options: [{ value: 'A', label: t('A') }] },
      }),
    ).toBe('Dropdown with 1 choice')
  })

  it('names the card that a field is drawn in, "transaction" when it does not say', () => {
    expect(cardOf(F.whCode)).toBe('Warehouse card')
    expect(cardOf(F.specialGrade)).toBe('Storage card')
    expect(cardOf({ id: 'x', kind: 'text', label: t('X') })).toBe('Transaction card')
    expect(Object.keys(CARD_NAMES).sort()).toEqual(['storage', 'transaction', 'warehouse'])
  })
})

describe('locateProblem', () => {
  const rows = treeRows(aprState)

  it('finds the tile, the submenu and the screen of a problem', () => {
    expect(locateProblem('category apr', rows)).toEqual({ kind: 'category', id: 'apr' })
    expect(locateProblem('category apr / group more', rows)).toEqual({
      kind: 'group',
      path: ['apr', 'more'],
    })
    expect(locateProblem('screen apr.loadingExample', rows)).toEqual({
      kind: 'screen',
      path: ['apr', 'loadingExample'],
    })
    expect(locateProblem('screen apr.loadingTwo', rows)).toEqual({
      kind: 'screen',
      path: ['apr', 'more', 'loadingTwo'],
    })
  })

  it('takes a problem of a field to its screen', () => {
    expect(locateProblem('screen apr.loadingTwo / field ticketNo', rows)).toEqual({
      kind: 'screen',
      path: ['apr', 'more', 'loadingTwo'],
    })
  })

  it('finds nothing for a place that is not in the draft, or for words that it does not know', () => {
    expect(locateProblem('screen apr.gone', rows)).toBeNull()
    expect(locateProblem('category nope', rows)).toBeNull()
    expect(locateProblem('category apr / group nope', rows)).toBeNull()
    expect(locateProblem('something else', rows)).toBeNull()
  })
})

describe('suggestTitle', () => {
  const sanitized = /^[A-Za-z0-9 .,:/()+-]{3,90}$/
  it('names the new tiles', () => {
    expect(suggestTitle([], aprState)).toBe('Add APR menu')
    const two: BuilderState = [...aprState, { id: 'apy', title: t('APY'), children: [] }]
    expect(suggestTitle([], two)).toBe('Add APR and APY menus')
  })

  it('names what changed when no tile is new', () => {
    const added: BuilderState = [
      {
        ...(aprState[0] ?? { id: 'apr', title: t('APR') }),
        children: [
          ...(aprState[0]?.children ?? []),
          { kind: 'screen', spec: { ...aprLoadingTwo, id: 'apr.third' } },
        ],
      },
    ]
    expect(suggestTitle(aprState, added)).toBe('Add 1 menu screen')
    const removedOne: BuilderState = [
      {
        ...(aprState[0] ?? { id: 'apr', title: t('APR') }),
        children: [{ kind: 'screen', spec: aprLoadingExample }],
      },
    ]
    expect(suggestTitle(aprState, removedOne)).toBe('Remove 1 menu screen')
    const changed: BuilderState = [
      {
        ...(aprState[0] ?? { id: 'apr', title: t('APR') }),
        children: [
          { kind: 'screen', spec: { ...aprLoadingExample, title: t('Renamed') } },
          ...(aprState[0]?.children.slice(1) ?? []),
        ],
      },
    ]
    expect(suggestTitle(aprState, changed)).toBe('Change menu screens')
    expect(suggestTitle(aprState, aprState)).toBe('Change the menu')
  })

  it('gives a title that the plan accepts, even when a name has characters that it does not', () => {
    const odd: BuilderState = [
      { id: 'q', title: { en: 'R&D "special" menu!', id: 'x' }, children: [] },
    ]
    expect(suggestTitle([], odd)).toMatch(sanitized)
    expect(suggestTitle([], aprState)).toMatch(sanitized)
  })
})

describe('takenLoadingTypes', () => {
  it('lists the types of the screens written by hand and of the other screens of the draft, in order, and leaves the screen that is edited out', () => {
    expect(takenLoadingTypes(aprState, [1, 2, 3], 'apr.loadingExample')).toEqual([
      { type: 1, by: 'a screen written by hand' },
      { type: 2, by: 'a screen written by hand' },
      { type: 3, by: 'a screen written by hand' },
      { type: 5, by: 'apr.loadingTwo' },
    ])
  })

  it('lists none for an empty draft with no screen written by hand', () => {
    expect(takenLoadingTypes([], [], 'x.y')).toEqual([])
  })
})

describe('childrenOf', () => {
  it('gives what is inside a tile and inside a submenu, in the order of the menu', () => {
    expect(
      childrenOf(aprState, ['apr']).map((node) => (node.kind === 'group' ? node.id : node.spec.id)),
    ).toEqual(['apr.loadingExample', 'more'])
    expect(
      childrenOf(aprState, ['apr', 'more']).map((node) =>
        node.kind === 'group' ? node.id : node.spec.id,
      ),
    ).toEqual(['apr.loadingTwo'])
  })

  it('gives nothing for a place that is not in the draft', () => {
    expect(childrenOf(aprState, ['nope'])).toEqual([])
    expect(childrenOf(aprState, ['apr', 'nope'])).toEqual([])
    expect(childrenOf([], ['apr'])).toEqual([])
  })
})
