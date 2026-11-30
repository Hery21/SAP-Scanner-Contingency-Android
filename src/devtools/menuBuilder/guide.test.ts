import { F } from '../../spec/fields'
import type { FieldDef } from '../../spec/types'
import {
  CARD_NAMES,
  STEP_IDS,
  childrenOf,
  selectionKey,
  STEP_LABELS,
  cardOf,
  describeField,
  homeTiles,
  idFromTitle,
  kindWord,
  locateProblem,
  plainPlace,
  stepStatuses,
  suggestTitle,
  takenLoadingTypes,
  type BaseTile,
} from './guide'
import { aprLoadingExample, aprLoadingTwo, aprState } from './menuBuilder.fixtures'
import type { BuilderState } from './model'
import { treeRows } from './treeRows'
import type { Problem } from './validate'

const t = (en: string): { en: string; id: string } => ({ en, id: en })
const error = (where: string, message = 'x'): Problem => ({ level: 'error', where, message })
const warning = (where: string): Problem => ({ level: 'warning', where, message: 'w' })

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

describe('stepStatuses', () => {
  const none: BuilderState = []
  it('says that nothing is there yet, for an empty draft that has not changed', () => {
    const states = stepStatuses({ draft: none, problems: [], changed: false })
    expect(STEP_IDS.map((id) => states[id].state)).toEqual(['empty', 'empty', 'empty', 'empty'])
    expect(states[1].note).toBe('No tile yet')
    expect(states[2].note).toBe('No screen yet')
    expect(states[3].note).toBe('Needs a screen')
    expect(states[4].note).toBe('Nothing to apply')
  })

  it('counts the tiles, the screens and the fields, and says "ready" for a draft with a change', () => {
    const states = stepStatuses({ draft: aprState, problems: [], changed: true })
    expect(states[1]).toEqual({ state: 'ok', note: '1 tile' })
    expect(states[2]).toEqual({ state: 'ok', note: '2 screens' })
    expect(states[3]).toEqual({
      state: 'ok',
      note: String(aprLoadingExample.fields.length + aprLoadingTwo.fields.length) + ' fields',
    })
    expect(states[4]).toEqual({ state: 'ok', note: 'Ready to apply' })
  })

  it('puts each error in the step that shows it, and a warning in none', () => {
    const problems = [
      error('category apr'),
      error('category apr / group more'),
      error('screen apr.loadingTwo'),
      error('screen apr.loadingTwo / field ticketNo'),
      warning('category apr'),
    ]
    const states = stepStatuses({ draft: aprState, problems, changed: true })
    expect(states[1]).toEqual({ state: 'problems', note: '2 errors to fix' })
    expect(states[2]).toEqual({ state: 'problems', note: '1 error to fix' })
    expect(states[3]).toEqual({ state: 'problems', note: '1 error to fix' })
    expect(states[4]).toEqual({ state: 'problems', note: '4 errors to fix' })
    const onlyWarning = stepStatuses({
      draft: aprState,
      problems: [warning('category apr')],
      changed: true,
    })
    expect(onlyWarning[1].state).toBe('ok')
    expect(onlyWarning[4].state).toBe('ok')
  })

  it('has a name for each of the four steps', () => {
    expect(STEP_IDS).toEqual([1, 2, 3, 4])
    expect(STEP_IDS.map((id) => STEP_LABELS[id])).toEqual([
      'Tiles and submenus',
      'Screens',
      'Fields',
      'Review and apply',
    ])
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

  it('has a word for each kind of row of the menu', () => {
    expect([kindWord('category'), kindWord('group'), kindWord('screen')]).toEqual([
      'Tile',
      'Submenu',
      'Screen',
    ])
  })
})

describe('plainPlace and locateProblem', () => {
  const rows = treeRows(aprState)

  it('says the place of a problem as a person would', () => {
    expect(plainPlace('category apr')).toBe('Tile apr')
    expect(plainPlace('category apr / group more')).toBe('Tile apr › submenu more')
    expect(plainPlace('screen apr.loadingTwo')).toBe('Screen apr.loadingTwo')
    expect(plainPlace('screen apr.loadingTwo / field ticketNo')).toBe(
      'Screen apr.loadingTwo › field ticketNo',
    )
    expect(plainPlace('category apr / group more / group inner')).toBe(
      'Tile apr › submenu more / group inner',
    )
  })

  it('finds the tile, the submenu and the screen of a problem, and the step that shows each', () => {
    expect(locateProblem('category apr', rows)).toEqual({
      selection: { kind: 'category', id: 'apr' },
      step: 1,
    })
    expect(locateProblem('category apr / group more', rows)).toEqual({
      selection: { kind: 'group', path: ['apr', 'more'] },
      step: 1,
    })
    expect(locateProblem('screen apr.loadingExample', rows)).toEqual({
      selection: { kind: 'screen', path: ['apr', 'loadingExample'] },
      step: 2,
    })
    expect(locateProblem('screen apr.loadingTwo', rows)).toEqual({
      selection: { kind: 'screen', path: ['apr', 'more', 'loadingTwo'] },
      step: 2,
    })
  })

  it('takes a problem of a field to the step of the fields, with its screen selected', () => {
    expect(locateProblem('screen apr.loadingTwo / field ticketNo', rows)).toEqual({
      selection: { kind: 'screen', path: ['apr', 'more', 'loadingTwo'] },
      step: 3,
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

describe('selectionKey', () => {
  it('names what is selected, and something else for each other place', () => {
    expect(selectionKey(null)).toBe('-')
    expect(selectionKey({ kind: 'category', id: 'apr' })).toBe('category:apr')
    expect(selectionKey({ kind: 'group', path: ['apr', 'more'] })).toBe('group:apr/more')
    expect(selectionKey({ kind: 'screen', path: ['apr', 'more', 'loadingTwo'] })).toBe(
      'screen:apr/more/loadingTwo',
    )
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
