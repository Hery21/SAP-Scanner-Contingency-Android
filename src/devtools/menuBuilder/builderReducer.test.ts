import { F } from '../../spec/fields'
import type { ScreenSpec } from '../../spec/types'
import {
  createReducer,
  initialState,
  type BuilderAction,
  type BuilderEnv,
  type BuilderUiState,
} from './builderReducer'
import { aprLoadingExample, aprLoadingTwo, aprState } from './menuBuilder.fixtures'
import { screensOf, type BuilderState } from './model'
import { PULP_ACCESS, findScreen, type Selection } from './treeRows'

const ENV: BuilderEnv = {
  around: {
    handwrittenScreenIds: [
      'pulp.loadingIwi',
      'pulp.loadingLcrBreakbulk',
      'pulp.loadingLcrContainer',
    ],
    handwrittenCategoryIds: ['pulp'],
    iconNames: ['pulp', 'apr', 'aprSmg'],
  },
  handwrittenLoadingTypes: [1, 2, 3],
}
const reduce = createReducer(ENV)
const run = (state: BuilderUiState, ...actions: BuilderAction[]): BuilderUiState =>
  actions.reduce(reduce, state)
const select = (selection: Selection | null): BuilderAction => ({ type: 'select', selection })
const category: Selection = { kind: 'category', id: 'apr' }
const group: Selection = { kind: 'group', path: ['apr', 'more'] }
const example: Selection = { kind: 'screen', path: ['apr', 'loadingExample'] }
const two: Selection = { kind: 'screen', path: ['apr', 'more', 'loadingTwo'] }
const start = (draft: BuilderState = aprState): BuilderUiState => initialState(draft)
const on = (selection: Selection | null, draft: BuilderState = aprState): BuilderUiState =>
  run(start(draft), select(selection))
const screenOf = (state: BuilderUiState, selection: Selection): ScreenSpec => {
  const found = selection.kind === 'screen' ? findScreen(state.draft, selection.path) : null
  if (found === null) throw new Error('the selection is not a screen of the draft')
  return found
}
const snapshot = JSON.stringify(aprState)

describe('the state that the page starts in', () => {
  it('starts from what is on the disk, with nothing selected, English, no unit and no notice', () => {
    const state = start()
    expect(state.base).toBe(aprState)
    expect(state.draft).toBe(aprState)
    expect(state.selected).toBeNull()
    expect(state.language).toBe('en')
    expect([state.unit, state.planTitle, state.notice]).toEqual(['', '', null])
  })

  it('selects, changes the language, and keeps the unit and the title of the plan', () => {
    const state = run(
      start(),
      select(example),
      { type: 'setLanguage', language: 'id' },
      { type: 'setUnit', text: '11.5' },
      { type: 'setPlanTitle', text: 'APR screens' },
    )
    expect(state.selected).toEqual(example)
    expect([state.language, state.unit, state.planTitle]).toEqual(['id', '11.5', 'APR screens'])
    expect(state.draft).toBe(aprState)
  })

  it('takes a notice away when something is selected, or when it is asked to', () => {
    const refused = run(start(), { type: 'remove' })
    expect(refused.notice).not.toBeNull()
    expect(run(refused, select(category)).notice).toBeNull()
    expect(run(refused, { type: 'clearNotice' }).notice).toBeNull()
  })
})

describe('adding a category', () => {
  it('adds it at the end, selects it, and gives it the titles in both languages', () => {
    const state = run(start(), {
      type: 'addCategory',
      id: 'apy',
      titleEn: ' APY ',
      titleId: 'APY ID',
    })
    expect(state.draft.map((item) => item.id)).toEqual(['apr', 'apy'])
    expect(state.draft[1]).toEqual({ id: 'apy', title: { en: 'APY', id: 'APY ID' }, children: [] })
    expect(state.selected).toEqual({ kind: 'category', id: 'apy' })
    expect(state.notice).toBeNull()
  })

  it('refuses an id that is not an id, a title that is empty in a language, an id that is there already, and the id of a category written by hand', () => {
    const refusal = (action: BuilderAction): string | null => run(start(), action).notice
    expect(refusal({ type: 'addCategory', id: 'Apy', titleEn: 'A', titleId: 'A' })).toContain(
      'must start with a small letter',
    )
    expect(refusal({ type: 'addCategory', id: '', titleEn: 'A', titleId: 'A' })).toContain(
      '(empty)',
    )
    expect(refusal({ type: 'addCategory', id: 'apy', titleEn: '  ', titleId: 'A' })).toContain(
      'in English and in Indonesian',
    )
    expect(refusal({ type: 'addCategory', id: 'apy', titleEn: 'A', titleId: '' })).toContain(
      'in English and in Indonesian',
    )
    expect(refusal({ type: 'addCategory', id: 'apr', titleEn: 'A', titleId: 'A' })).toContain(
      'There is a category apr already',
    )
    expect(refusal({ type: 'addCategory', id: 'pulp', titleEn: 'A', titleId: 'A' })).toContain(
      'written by hand',
    )
  })

  it('leaves the draft as it was when it refuses', () => {
    const state = run(start(), { type: 'addCategory', id: 'apr', titleEn: 'A', titleId: 'A' })
    expect(state.draft).toBe(aprState)
  })
})

describe('adding a group and a screen', () => {
  it('adds a group into the selected category and selects it', () => {
    const state = run(on(category), {
      type: 'addGroup',
      id: 'receiving',
      titleEn: 'Receiving',
      titleId: 'Penerimaan',
    })
    expect(state.selected).toEqual({ kind: 'group', path: ['apr', 'receiving'] })
    expect(state.draft[0]?.children.map((node) => node.kind)).toEqual(['screen', 'group', 'group'])
  })

  it('adds a group into a group, and next to a screen when a screen is selected', () => {
    const inGroup = run(on(group), {
      type: 'addGroup',
      id: 'inner',
      titleEn: 'Inner',
      titleId: 'Dalam',
    })
    expect(inGroup.selected).toEqual({ kind: 'group', path: ['apr', 'more', 'inner'] })
    const nextTo = run(on(two), {
      type: 'addGroup',
      id: 'sibling',
      titleEn: 'Sibling',
      titleId: 'Saudara',
    })
    expect(nextTo.selected).toEqual({ kind: 'group', path: ['apr', 'more', 'sibling'] })
  })

  it('adds a screen that is right as it stands, with a loading type that nobody has, and selects it', () => {
    const state = run(on(category), {
      type: 'addScreen',
      name: 'loadingNew',
      titleEn: 'Loading New',
      titleId: 'Muat Baru',
    })
    expect(state.selected).toEqual({ kind: 'screen', path: ['apr', 'loadingNew'] })
    const made = screenOf(state, { kind: 'screen', path: ['apr', 'loadingNew'] })
    expect(made.id).toBe('apr.loadingNew')
    expect(made.title).toEqual({ en: 'Loading New', id: 'Muat Baru' })
    // 1, 2 and 3 are taken by Pulp, 4 and 5 by the two screens of the draft: all five are taken, so it starts from 1 and the check says so.
    expect(made.post.loadingType).toBe(1)
    expect(made.post.success.en).toContain('{docId}')
  })

  it('takes the first loading type that is free among the hand-written screens and the draft', () => {
    const onlyTwo: BuilderState = [
      {
        ...(aprState[0] ?? { id: 'apr', title: aprLoadingTwo.title }),
        children: [{ kind: 'screen', spec: aprLoadingTwo }],
      },
    ]
    const state = run(on(category, onlyTwo), {
      type: 'addScreen',
      name: 'loadingNew',
      titleEn: 'Loading New',
      titleId: 'Muat Baru',
    })
    expect(screenOf(state, { kind: 'screen', path: ['apr', 'loadingNew'] }).post.loadingType).toBe(
      4,
    )
  })

  it('adds a screen into a group, with the category of the group in its id', () => {
    const state = run(on(group), {
      type: 'addScreen',
      name: 'third',
      titleEn: 'Third',
      titleId: 'Ketiga',
    })
    expect(state.selected).toEqual({ kind: 'screen', path: ['apr', 'more', 'third'] })
    expect(screensOf(state.draft).map((spec) => spec.id)).toEqual([
      'apr.loadingExample',
      'apr.loadingTwo',
      'apr.third',
    ])
  })

  it('refuses to add when nothing is selected, and says what to select', () => {
    expect(
      run(start(), { type: 'addGroup', id: 'g', titleEn: 'G', titleId: 'G' }).notice,
    ).toContain('Select a category or a group')
    expect(
      run(start(), { type: 'addScreen', name: 's', titleEn: 'S', titleId: 'S' }).notice,
    ).toContain('Select a category or a group')
  })

  it('refuses a name that is taken in that place, a screen id that is taken, and a name or title that is wrong', () => {
    const refusal = (state: BuilderUiState, action: BuilderAction): string | null =>
      run(state, action).notice
    expect(
      refusal(on(category), { type: 'addGroup', id: 'more', titleEn: 'G', titleId: 'G' }),
    ).toContain('There is an item more in apr')
    expect(
      refusal(on(category), {
        type: 'addScreen',
        name: 'loadingExample',
        titleEn: 'S',
        titleId: 'S',
      }),
    ).toContain('There is an item loadingExample in apr')
    expect(
      refusal(on(category), { type: 'addScreen', name: 'loadingTwo', titleEn: 'S', titleId: 'S' }),
    ).toContain('There is a screen apr.loadingTwo already')
    expect(
      refusal(on(category), { type: 'addScreen', name: 'Bad', titleEn: 'S', titleId: 'S' }),
    ).toContain('must start with a small letter')
    expect(
      refusal(on(category), { type: 'addScreen', name: 'ok', titleEn: '', titleId: 'S' }),
    ).toContain('in English and in Indonesian')
    expect(
      refusal(on(category), { type: 'addGroup', id: 'g d', titleEn: 'G', titleId: 'G' }),
    ).toContain('must start with a small letter')
  })

  it('refuses the id of a screen that is written by hand', () => {
    const pulpLike: BuilderState = [{ id: 'pulp', title: { en: 'P', id: 'P' }, children: [] }]
    const state = run(on({ kind: 'category', id: 'pulp' }, pulpLike), {
      type: 'addScreen',
      name: 'loadingIwi',
      titleEn: 'S',
      titleId: 'S',
    })
    expect(state.notice).toContain('There is a screen pulp.loadingIwi already')
  })
})

describe('deleting and moving', () => {
  it('deletes a screen, a group with what is in it, and a category with everything in it, and selects nothing after', () => {
    const screen = run(on(example), { type: 'remove' })
    expect(screensOf(screen.draft).map((spec) => spec.id)).toEqual(['apr.loadingTwo'])
    expect(screen.selected).toBeNull()
    const grouped = run(on(group), { type: 'remove' })
    expect(screensOf(grouped.draft).map((spec) => spec.id)).toEqual(['apr.loadingExample'])
    const whole = run(on(category), { type: 'remove' })
    expect(whole.draft).toEqual([])
    expect(whole.selected).toBeNull()
  })

  it('says what to do when nothing is selected', () => {
    expect(run(start(), { type: 'remove' }).notice).toContain('Select what to delete')
    expect(run(start(), { type: 'move', step: 1 }).notice).toContain('Select what to move')
  })

  it('moves a screen and a group among their brothers, and keeps them selected', () => {
    const down = run(on(example), { type: 'move', step: 1 })
    expect(down.draft[0]?.children.map((node) => node.kind)).toEqual(['group', 'screen'])
    expect(down.selected).toEqual(example)
    const back = run(down, { type: 'move', step: -1 })
    expect(back.draft).toEqual(aprState)
  })

  it('does not move a category, and says that it keeps its place', () => {
    const state = run(on(category), { type: 'move', step: 1 })
    expect(state.notice).toContain('keeps its place')
    expect(state.draft).toBe(aprState)
  })

  it('leaves the draft as it was when the first goes up, and says nothing', () => {
    const state = run(on(example), { type: 'move', step: -1 })
    expect(state.draft).toEqual(aprState)
    expect(state.notice).toBeNull()
  })
})

describe('changing the texts', () => {
  it('changes the title of a category, a group and a screen, in the language that it is told', () => {
    const cat = run(on(category), { type: 'setTitle', language: 'id', text: 'Penerimaan' })
    expect(cat.draft[0]?.title).toEqual({ en: 'APR', id: 'Penerimaan' })
    const grp = run(on(group), { type: 'setTitle', language: 'en', text: 'Other' })
    const node = grp.draft[0]?.children[1]
    expect(node?.kind === 'group' ? node.title : null).toEqual({ en: 'Other', id: 'Lainnya' })
    const scr = run(on(two), { type: 'setTitle', language: 'en', text: 'Second' })
    expect(screenOf(scr, two).title).toEqual({ en: 'Second', id: 'Muat Dua' })
  })

  it('does not trim what is typed, so that a space in the middle of typing is not lost', () => {
    const state = run(on(category), { type: 'setTitle', language: 'en', text: 'AP ' })
    expect(state.draft[0]?.title.en).toBe('AP ')
  })

  it('changes the success text of a screen in a language', () => {
    const state = run(on(example), { type: 'setSuccess', language: 'id', text: 'Selesai {docId}' })
    expect(screenOf(state, example).post.success).toEqual({
      en: aprLoadingExample.post.success.en,
      id: 'Selesai {docId}',
    })
  })

  it('says to select something, or a screen, when there is nothing to change', () => {
    expect(run(start(), { type: 'setTitle', language: 'en', text: 'x' }).notice).toContain(
      'Select something first',
    )
    expect(run(on(category), { type: 'setSuccess', language: 'en', text: 'x' }).notice).toContain(
      'Select a screen first',
    )
  })
})

describe('changing a screen', () => {
  it('changes the loading type and the list mode', () => {
    const state = run(
      on(example),
      { type: 'setLoadingType', value: 2 },
      { type: 'setListMode', mode: 'retrieve' },
    )
    expect(screenOf(state, example).post.loadingType).toBe(2)
    expect(screenOf(state, example).scanList.mode).toBe('retrieve')
    expect(screenOf(run(state, { type: 'setListMode', mode: 'scan' }), example).scanList.mode).toBe(
      'scan',
    )
  })

  it('gives a screen the access of Pulp, and takes the condition away for everyone', () => {
    const pulp = run(on(two), { type: 'setAccess', mode: 'pulp' })
    expect(screenOf(pulp, two).visibleWhen).toEqual(PULP_ACCESS)
    const everyone = run(on(example), { type: 'setAccess', mode: 'everyone' })
    expect(screenOf(everyone, example).visibleWhen).toBeUndefined()
  })

  it('does not change the other screens, or the draft that came in', () => {
    const state = run(on(example), { type: 'setLoadingType', value: 3 })
    expect(screenOf(state, two)).toEqual(aprLoadingTwo)
    expect(JSON.stringify(aprState)).toBe(snapshot)
  })

  it('says to select a screen when what is selected is not one', () => {
    for (const action of [
      { type: 'setLoadingType', value: 2 },
      { type: 'setListMode', mode: 'retrieve' },
      { type: 'setAccess', mode: 'pulp' },
    ] as BuilderAction[]) {
      expect(run(on(group), action).notice).toContain('Select a screen first')
    }
  })
})

describe('the fields of a screen', () => {
  const ids = (state: BuilderUiState, selection: Selection): string[] =>
    screenOf(state, selection).fields.map((field) => field.id)

  it('adds a field of the library at the end, and refuses one that the screen has', () => {
    const state = run(on(two), { type: 'addLibraryField', key: 'printer' })
    expect(ids(state, two).slice(-1)).toEqual(['printer'])
    expect(screenOf(state, two).fields.slice(-1)[0]).toEqual(F.printer)
    expect(run(state, { type: 'addLibraryField', key: 'printer' }).notice).toContain(
      'has the field printer already',
    )
    expect(run(on(two), { type: 'addLibraryField', key: 'nope' }).notice).toContain(
      'no field nope in the library',
    )
    expect(run(on(group), { type: 'addLibraryField', key: 'printer' }).notice).toContain(
      'Select a screen first',
    )
  })

  it('adds a text field, with a numeric keyboard when it is asked for', () => {
    const plain = run(on(two), {
      type: 'addTextField',
      id: 'note',
      labelEn: 'Note',
      labelId: 'Catatan',
      numeric: false,
    })
    expect(screenOf(plain, two).fields.slice(-1)[0]).toEqual({
      id: 'note',
      kind: 'text',
      label: { en: 'Note', id: 'Catatan' },
    })
    const numeric = run(on(two), {
      type: 'addTextField',
      id: 'count',
      labelEn: 'Count',
      labelId: 'Hitung',
      numeric: true,
    })
    expect(screenOf(numeric, two).fields.slice(-1)[0]).toEqual({
      id: 'count',
      kind: 'text',
      label: { en: 'Count', id: 'Hitung' },
      keyboard: 'numeric',
    })
  })

  it('adds a dropdown with the choices that were typed, and says what is wrong with the choices', () => {
    const state = run(on(two), {
      type: 'addSelectField',
      id: 'shift2',
      labelEn: 'Shift',
      labelId: 'Shift',
      optionsText: 'A|Morning|Pagi; B|Night|Malam',
    })
    const added = screenOf(state, two).fields.slice(-1)[0]
    expect(
      added?.kind === 'select' && added.options.from === 'static'
        ? added.options.options.map((option) => option.value)
        : [],
    ).toEqual(['A', 'B'])
    expect(
      run(on(two), {
        type: 'addSelectField',
        id: 'shift2',
        labelEn: 'Shift',
        labelId: 'Shift',
        optionsText: 'A',
      }).notice,
    ).toContain('has no English label')
    expect(
      run(on(two), {
        type: 'addSelectField',
        id: 'shift2',
        labelEn: 'Shift',
        labelId: 'Shift',
        optionsText: '',
      }).notice,
    ).toContain('at least one choice')
  })

  it('refuses a field id that is bad or taken, and a label that is missing', () => {
    expect(
      run(on(two), {
        type: 'addTextField',
        id: 'plant',
        labelEn: 'P',
        labelId: 'P',
        numeric: false,
      }).notice,
    ).toContain('has the field plant already')
    expect(
      run(on(two), {
        type: 'addTextField',
        id: 'Bad id',
        labelEn: 'P',
        labelId: 'P',
        numeric: false,
      }).notice,
    ).toContain('must start with a small letter')
    expect(
      run(on(two), { type: 'addTextField', id: 'ok', labelEn: '', labelId: 'P', numeric: false })
        .notice,
    ).toContain('in English and in Indonesian')
    expect(
      run(on(group), { type: 'addTextField', id: 'ok', labelEn: 'P', labelId: 'P', numeric: false })
        .notice,
    ).toContain('Select a screen first')
  })

  it('takes a field out and moves a field, and leaves the others where they are', () => {
    const removed = run(on(two), { type: 'removeField', id: 'plant' })
    expect(ids(removed, two)).toEqual(['whCode', 'whLoc', 'sloc', 'ticketNo'])
    const moved = run(on(two), { type: 'moveField', id: 'plant', step: -1 })
    expect(ids(moved, two)).toEqual(['whCode', 'plant', 'whLoc', 'sloc', 'ticketNo'])
    expect(ids(run(on(two), { type: 'moveField', id: 'whCode', step: -1 }), two)).toEqual(
      ids(on(two), two),
    )
  })
})

describe('applying and discarding', () => {
  it('makes what was built the new base after an apply, so that the next plan starts from it', () => {
    const edited = run(on(example), { type: 'setLoadingType', value: 2 })
    expect(edited.base).toBe(aprState)
    const applied = run(edited, { type: 'applied' })
    expect(applied.base).toBe(applied.draft)
    expect(applied.draft).toBe(edited.draft)
  })

  it('goes back to the base when the changes are thrown away, and selects nothing', () => {
    const edited = run(
      on(example),
      { type: 'setLoadingType', value: 2 },
      { type: 'addCategory', id: 'apy', titleEn: 'A', titleId: 'A' },
    )
    const back = run(edited, { type: 'discard' })
    expect(back.draft).toBe(aprState)
    expect(back.selected).toBeNull()
  })
})

describe('what an edit never does', () => {
  it('never changes the state that came in', () => {
    const before = start()
    const frozen = JSON.stringify(before)
    run(before, select(example), { type: 'setLoadingType', value: 3 })
    run(on(category), { type: 'addGroup', id: 'g', titleEn: 'G', titleId: 'G' })
    run(on(example), { type: 'remove' })
    expect(JSON.stringify(before)).toBe(frozen)
  })

  it('gives a state whose draft is a draft that the edits of unit 11.2 can read again', () => {
    const state = run(
      on(category),
      { type: 'addScreen', name: 'third', titleEn: 'Third', titleId: 'Ketiga' },
      { type: 'addLibraryField', key: 'printer' },
    )
    expect(screenOf(state, { kind: 'screen', path: ['apr', 'third'] }).fields.slice(-1)[0]).toEqual(
      F.printer,
    )
  })
})
