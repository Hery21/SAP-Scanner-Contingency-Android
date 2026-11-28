import { F } from '../../spec/fields'
import type { FieldDef, ScreenSpec } from '../../spec/types'
import { aprLoadingExample, aprLoadingTwo, aprState } from './menuBuilder.fixtures'
import type { BuilderState } from './model'
import { hasErrors, validateState, type Problem, type Surroundings } from './validate'

const AROUND: Surroundings = {
  handwrittenScreenIds: ['pulp.loadingIwi', 'pulp.loadingLcrBreakbulk', 'pulp.loadingLcrContainer'],
  handwrittenCategoryIds: ['pulp'],
  iconNames: ['pulp', 'apr', 'aprSmg', 'apy', 'binToBin', 'ihp', 'truck'],
}

// The state of the fixtures with one screen changed.
function withExample(patch: Partial<ScreenSpec>): BuilderState {
  const changed: ScreenSpec = { ...aprLoadingExample, ...patch }
  return [
    {
      id: 'apr',
      title: { en: 'APR', id: 'APR' },
      children: [
        { kind: 'screen', spec: changed },
        {
          kind: 'group',
          id: 'more',
          title: { en: 'More', id: 'Lainnya' },
          children: [{ kind: 'screen', spec: aprLoadingTwo }],
        },
      ],
    },
  ]
}
const withFields = (fields: readonly FieldDef[]): BuilderState => withExample({ fields })
const errorsOf = (state: BuilderState): string[] =>
  validateState(state, AROUND)
    .filter((problem) => problem.level === 'error')
    .map((problem) => problem.where + ': ' + problem.message)
const warningsOf = (state: BuilderState): string[] =>
  validateState(state, AROUND)
    .filter((problem) => problem.level === 'warning')
    .map((problem) => problem.where + ': ' + problem.message)
const says = (lines: readonly string[], part: string): boolean =>
  lines.some((line) => line.includes(part))

describe('validateState: a draft that is right', () => {
  it('has no error and no warning', () => {
    expect(validateState(aprState, AROUND)).toEqual([])
  })

  it('has no problem when the builder made nothing', () => {
    expect(validateState([], AROUND)).toEqual([])
  })

  it('says whether there is an error', () => {
    const problems: Problem[] = [{ level: 'warning', where: 'x', message: 'y' }]
    expect(hasErrors(problems)).toBe(false)
    expect(hasErrors([...problems, { level: 'error', where: 'x', message: 'z' }])).toBe(true)
  })
})

describe('validateState: texts', () => {
  it('needs both languages for the title of a screen', () => {
    expect(
      says(errorsOf(withExample({ title: { en: 'Loading Example', id: '  ' } })), 'has no id text'),
    ).toBe(true)
  })

  it('does not take a space at the start or the end of a text', () => {
    expect(
      says(errorsOf(withExample({ title: { en: ' Loading', id: 'Muat' } })), 'has a space'),
    ).toBe(true)
  })

  it('does not take two opening braces in a row, which the phase-runner reads as a placeholder', () => {
    const state = withExample({ title: { en: 'Loading ' + '{' + '{x}}', id: 'Muat' } })
    expect(says(errorsOf(state), 'placeholder')).toBe(true)
  })

  it('needs {docId} in both success texts', () => {
    const state = withExample({
      post: { ...aprLoadingExample.post, success: { en: 'Posted', id: 'Diposting {docId}' } },
    })
    const errors = errorsOf(state)
    expect(says(errors, 'success text (en) must have {docId}')).toBe(true)
    expect(says(errors, 'success text (id) must have {docId}')).toBe(false)
  })

  it('needs both languages for the title of a category and of a group', () => {
    const state: BuilderState = [
      {
        id: 'apr',
        title: { en: '', id: 'APR' },
        children: [
          {
            kind: 'group',
            id: 'more',
            title: { en: 'More', id: '' },
            children: [{ kind: 'screen', spec: aprLoadingTwo }],
          },
        ],
      },
    ]
    const errors = errorsOf(state)
    expect(says(errors, 'category apr: the title has no en text')).toBe(true)
    expect(says(errors, 'group more: the title has no id text')).toBe(true)
  })
})

describe('validateState: ids and names', () => {
  it('does not take a screen id that a hand-written screen has', () => {
    expect(
      says(errorsOf(withExample({ id: 'pulp.loadingIwi' })), 'another screen has this id'),
    ).toBe(true)
  })

  it('does not take the id of a category that is written by hand', () => {
    const state: BuilderState = [
      {
        id: 'pulp',
        title: { en: 'Pulp', id: 'Pulp' },
        children: [{ kind: 'screen', spec: { ...aprLoadingTwo, id: 'pulp.loadingTwo' } }],
      },
    ]
    expect(says(errorsOf(state), 'written by hand')).toBe(true)
  })

  it('needs <category>.<name> for the id of a screen, and the category of the id to be its category', () => {
    expect(
      says(errorsOf(withExample({ id: 'Loading Example' })), 'must be <category>.<name>'),
    ).toBe(true)
    expect(
      says(errorsOf(withExample({ id: 'apy.loadingExample' })), 'the category of the id is apy'),
    ).toBe(true)
  })

  it('does not take two screens next to each other with the same name', () => {
    const state: BuilderState = [
      {
        id: 'apr',
        title: { en: 'APR', id: 'APR' },
        children: [
          { kind: 'screen', spec: aprLoadingTwo },
          { kind: 'screen', spec: { ...aprLoadingTwo, title: { en: 'Again', id: 'Lagi' } } },
        ],
      },
    ]
    const errors = errorsOf(state)
    expect(says(errors, 'another item next to it has the name loadingTwo')).toBe(true)
    expect(says(errors, 'another screen has this id')).toBe(true)
  })

  it('does not take two screens whose names in the code are the same', () => {
    const one: ScreenSpec = { ...aprLoadingTwo, id: 'a.bC' }
    const two: ScreenSpec = { ...aprLoadingTwo, id: 'aB.c' }
    const state: BuilderState = [
      { id: 'a', title: { en: 'A', id: 'A' }, children: [{ kind: 'screen', spec: one }] },
      { id: 'aB', title: { en: 'AB', id: 'AB' }, children: [{ kind: 'screen', spec: two }] },
    ]
    expect(says(errorsOf(state), 'its name in the code (aBC)')).toBe(true)
  })

  it('does not take two categories with the same id, or a category with nothing in it', () => {
    const state: BuilderState = [
      { id: 'apr', title: { en: 'APR', id: 'APR' }, children: [] },
      {
        id: 'apr',
        title: { en: 'APR', id: 'APR' },
        children: [{ kind: 'screen', spec: aprLoadingTwo }],
      },
    ]
    const errors = errorsOf(state)
    expect(says(errors, 'another category has this id')).toBe(true)
    expect(says(errors, 'a category with nothing in it')).toBe(true)
  })

  it('warns about a category with no icon, and says what the developer does about it', () => {
    const state: BuilderState = [
      {
        id: 'extra',
        title: { en: 'Extra', id: 'Extra' },
        children: [{ kind: 'screen', spec: { ...aprLoadingTwo, id: 'extra.loadingTwo' } }],
      },
    ]
    expect(errorsOf(state)).toEqual([])
    expect(says(warningsOf(state), 'src/components/Icon/Icon.tsx')).toBe(true)
  })
})

describe('validateState: fields', () => {
  it('needs at least one field, and does not take two with the same id', () => {
    expect(says(errorsOf(withFields([])), 'at least one field')).toBe(true)
    expect(
      says(
        errorsOf(withFields([F.whCode, F.whCode, F.plant, F.sloc, F.quantity, F.material])),
        'two fields have the id whCode',
      ),
    ).toBe(true)
  })

  it('needs a choice in a dropdown with its own list, and does not take two choices with the same value', () => {
    const empty: FieldDef = {
      id: 'shift',
      kind: 'select',
      label: { en: 'Shift', id: 'Shift' },
      options: { from: 'static', options: [] },
    }
    const twice: FieldDef = {
      id: 'shift',
      kind: 'select',
      label: { en: 'Shift', id: 'Shift' },
      options: {
        from: 'static',
        options: [
          { value: 'A', label: { en: 'A', id: 'A' } },
          { value: 'A', label: { en: 'B', id: 'B' } },
        ],
      },
    }
    const base = aprLoadingExample.fields.filter((field) => field.id !== 'shift')
    expect(says(errorsOf(withFields([...base, empty])), 'at least one choice')).toBe(true)
    expect(says(errorsOf(withFields([...base, twice])), 'two choices have the value A')).toBe(true)
  })

  it('does not take a pattern that is not a regular expression, or a least length above the most', () => {
    const base = aprLoadingExample.fields.filter((field) => field.id !== 'shift')
    const broken: FieldDef = {
      id: 'code',
      kind: 'text',
      label: { en: 'Code', id: 'Kode' },
      pattern: '[',
    }
    const range: FieldDef = {
      id: 'code',
      kind: 'text',
      label: { en: 'Code', id: 'Kode' },
      min: 5,
      max: 2,
    }
    expect(says(errorsOf(withFields([...base, broken])), 'not a regular expression')).toBe(true)
    expect(says(errorsOf(withFields([...base, range])), 'least length is more than the most')).toBe(
      true,
    )
  })

  it('does not take a check that sends a field that the screen does not have', () => {
    const lonely = aprLoadingExample.fields.filter((field) => field.id !== 'plant')
    expect(
      says(errorsOf(withFields(lonely)), 'it sends plant, which is not a field of the screen'),
    ).toBe(true)
  })

  it('warns about a check that sends a field that is drawn below it', () => {
    const late: FieldDef = {
      id: 'ticketNo',
      section: 'warehouse',
      kind: 'text',
      label: { en: 'Ticket No', id: 'No. Tiket' },
      lookup: { check: 'iwi', params: ['whCode', 'quantity'], notFound: { en: 'No', id: 'Tidak' } },
    }
    const base = aprLoadingExample.fields.filter((field) => field.id !== 'shift')
    const warnings = warningsOf(withFields([...base, late]))
    expect(says(warnings, 'it sends quantity, which is drawn below it')).toBe(true)
    expect(says(warnings, 'whCode')).toBe(false)
  })
})

describe('validateState: the list, the posting and who sees it', () => {
  it('needs the target of the count to be a text field of the screen', () => {
    const noTarget = {
      ...aprLoadingExample,
      scanList: { ...aprLoadingExample.scanList, target: 'nothing' },
    } as ScreenSpec
    const selectTarget = {
      ...aprLoadingExample,
      scanList: { ...aprLoadingExample.scanList, target: 'plant' },
    } as ScreenSpec
    expect(says(errorsOf(withExample(noTarget)), 'nothing, which is not a field')).toBe(true)
    expect(says(errorsOf(withExample(selectTarget)), 'plant, which is not a text field')).toBe(true)
  })

  it('does not take a scan field with the id of a field of the screen', () => {
    const scan = aprLoadingExample.scanList
    if (scan.mode !== 'scan') throw new Error('the example scans')
    const clash = {
      ...aprLoadingExample,
      scanList: { ...scan, input: { ...scan.input, id: 'material' } },
    }
    expect(says(errorsOf(withExample(clash)), 'the scan field has the id material')).toBe(true)
  })

  it('does not take a check that does not exist', () => {
    const state = withExample({
      scanList: {
        mode: 'retrieve',
        load: {
          check: 'nothing' as never,
          params: ['whCode'],
          notFound: { en: 'No', id: 'Tidak' },
        },
      },
    })
    expect(says(errorsOf(state), 'nothing is not a check that exists')).toBe(true)
  })

  it('does not take a path outside /api/v1/, and warns about a path that the contract does not have', () => {
    expect(
      says(
        errorsOf(withExample({ post: { ...aprLoadingExample.post, path: '/other' } })),
        'must start with /api/v1/',
      ),
    ).toBe(true)
    const state = withExample({ post: { ...aprLoadingExample.post, path: '/api/v1/apr/loadings' } })
    expect(errorsOf(state)).toEqual([])
    expect(says(warningsOf(state), 'is not in the contract yet')).toBe(true)
  })

  it('warns about a loading type that another screen has', () => {
    const state = withExample({ post: { ...aprLoadingExample.post, loadingType: 5 } })
    expect(says(warningsOf(state), 'the loading type 5 is used by apr.loadingExample too')).toBe(
      true,
    )
  })

  it('does not take a condition on who sees a screen that is not about the warehouse, the location or the flag', () => {
    const state = withExample({
      visibleWhen: [
        { user: 'name' as never, equals: 'A01' },
        { user: 'loading', equals: ' ' },
      ],
    })
    const errors = errorsOf(state)
    expect(says(errors, 'name is not whCode, whLoc or loading')).toBe(true)
    expect(says(errors, 'the value of loading is empty')).toBe(true)
  })
})
