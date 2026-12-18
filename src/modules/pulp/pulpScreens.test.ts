import { F } from '../../spec/fields'
import type { FieldDef, ScreenSpec } from '../../spec/types'
import { loadingIwi } from './loadingIwi.screen'
import { loadingLcrBreakbulk } from './loadingLcrBreakbulk.screen'
import { loadingLcrContainer } from './loadingLcrContainer.screen'
import { PRD_PULP, compareToPrd } from './prdExpectations'

const SPECS: Record<string, ScreenSpec> = {
  'pulp.loadingIwi': loadingIwi,
  'pulp.loadingLcrBreakbulk': loadingLcrBreakbulk,
  'pulp.loadingLcrContainer': loadingLcrContainer,
}
const prdOf = (id: string) => {
  const found = PRD_PULP.find((screen) => screen.id === id)
  if (found === undefined) throw new Error('No PRD entry for ' + id)
  return found
}
const problems = (spec: ScreenSpec) => compareToPrd(spec, prdOf(spec.id))
const fieldOf = (spec: ScreenSpec, id: string): FieldDef => {
  const found = spec.fields.find((field) => field.id === id)
  if (found === undefined) throw new Error('No field ' + id + ' on ' + spec.id)
  return found
}

describe('the Pulp screens against the PRD', () => {
  it('has one expectation for each screen, and no other', () => {
    expect(PRD_PULP.map((screen) => screen.id).sort()).toEqual(Object.keys(SPECS).sort())
  })
  it.each(PRD_PULP.map((screen) => [screen.title, screen.id] as const))(
    '%s agrees with the PRD in every field, in its order',
    (_title, id) => {
      expect(problems(SPECS[id] as ScreenSpec)).toEqual([])
    },
  )
  it('has the field counts of the PRD tables: 11, 13 and 15 (the Batch scan is not a field)', () => {
    expect(loadingIwi.fields).toHaveLength(11)
    expect(loadingLcrBreakbulk.fields).toHaveLength(13)
    expect(loadingLcrContainer.fields).toHaveLength(15)
  })
})

describe('the comparison with the PRD finds a mistake in a spec', () => {
  // Each case breaks one thing in a copy of a real spec. If the comparison said nothing, the test above could not be trusted.
  const dropLast = (spec: ScreenSpec): ScreenSpec => ({ ...spec, fields: spec.fields.slice(0, -1) })
  const swap = (spec: ScreenSpec, a: number, b: number): ScreenSpec => {
    const fields = [...spec.fields]
    const first = fields[a] as FieldDef
    fields[a] = fields[b] as FieldDef
    fields[b] = first
    return { ...spec, fields }
  }
  const replace = (spec: ScreenSpec, id: string, field: FieldDef): ScreenSpec => ({
    ...spec,
    fields: spec.fields.map((existing) => (existing.id === id ? field : existing)),
  })
  const MISTAKES: [string, (spec: ScreenSpec) => ScreenSpec][] = [
    ['a field that is dropped', dropLast],
    ['two fields that are swapped', (spec) => swap(spec, 2, 3)],
    ['an extra field', (spec) => ({ ...spec, fields: [...spec.fields, F.printer] })],
    [
      'a plant that is missing from the list',
      (spec) =>
        replace(spec, 'plant', {
          ...F.plant,
          options: { from: 'static', options: F.plant.options.options.slice(1) },
        }),
    ],
    [
      'a plant that is added to the list',
      (spec) =>
        replace(spec, 'plant', {
          ...F.plant,
          options: {
            from: 'static',
            options: [
              ...F.plant.options.options,
              { value: '5999', label: { en: '5999', id: '5999' } },
            ],
          },
        }),
    ],
    ['a default that is changed', (spec) => replace(spec, 'sloc', { ...F.sloc, default: '1300' })],
    [
      'a default that is missing',
      (spec) => replace(spec, 'sloc', { id: 'sloc', kind: 'text', label: F.sloc.label }),
    ],
    [
      'a dropdown that is a text field',
      (spec) => replace(spec, 'plant', { id: 'plant', kind: 'text', label: F.plant.label }),
    ],
    [
      'a text field that is a dropdown',
      (spec) =>
        replace(spec, 'sloc', {
          id: 'sloc',
          kind: 'select',
          label: F.sloc.label,
          options: { from: 'master', table: 'specialGrade' },
        }),
    ],
    [
      'WH Code that is typed and not taken from the user',
      (spec) =>
        replace(spec, 'whCode', {
          ...F.whCode,
          options: { from: 'master', table: 'specialGrade' },
        }),
    ],
    [
      'a label that is mistyped',
      (spec) => replace(spec, 'plant', { ...F.plant, label: { en: 'Plan', id: 'Plan' } }),
    ],
    [
      'another loading type',
      (spec) => ({
        ...spec,
        post: { ...spec.post, loadingType: spec.post.loadingType === 1 ? 2 : 1 },
      }),
    ],
    ['another title', (spec) => ({ ...spec, title: { en: 'Loading', id: 'Loading' } })],
    [
      'another success text',
      (spec) => ({
        ...spec,
        post: { ...spec.post, success: { en: 'Posted {docId}', id: 'Diposting {docId}' } },
      }),
    ],
    [
      'a list that is retrieved when it should be scanned (or the other way round)',
      (spec) => ({
        ...spec,
        scanList:
          spec.scanList.mode === 'scan'
            ? {
                mode: 'retrieve',
                load: { check: 'batchesByIwi', params: ['whCode'], notFound: { en: 'x', id: 'x' } },
              }
            : loadingIwi.scanList,
      }),
    ],
  ]
  it.each(MISTAKES)('%s', (_name, mistake) => {
    const screens = Object.values(SPECS)
    // A mistake that does not apply to a screen (a plant list on a screen with no plant) leaves it as it was. It has to change at least one screen, and
    // every screen that it changes has to be found.
    const changed = screens.filter((spec) => JSON.stringify(mistake(spec)) !== JSON.stringify(spec))
    expect(changed.length).toBeGreaterThan(0)
    for (const spec of changed) expect(problems(mistake(spec))).not.toEqual([])
  })
  it('says what is wrong, in a sentence that names the field', () => {
    expect(problems(replace(loadingIwi, 'sloc', { ...F.sloc, default: '1300' }))).toEqual([
      'field 4 (SLoc) starts as "1300", the PRD says "1201"',
    ])
    expect(problems(dropLast(loadingIwi))).toContain('the spec has 10 fields, the PRD has 11')
    expect(problems(dropLast(loadingIwi))).toContain('field 11 (Printer) is missing')
  })
})

describe('the choices that the PRD leaves open, as the specs decide them', () => {
  it('takes WH Location from the user on all three screens, although 3.2 and 3.3 say WHCode (PRD open question)', () => {
    for (const spec of Object.values(SPECS)) expect(fieldOf(spec, 'whLoc')).toBe(F.whLoc)
  })
  it('gives Destination Storage Type the same four values as Source Storage Type', () => {
    expect(F.destStorage.options.options.map((option) => option.value)).toEqual(
      F.sourceStorage.options.options.map((option) => option.value),
    )
  })
  it('has no Printer on Loading LCR Breakbulk, although its mapping lists one (PRD open question)', () => {
    expect(loadingLcrBreakbulk.fields.map((field) => field.id)).not.toContain('printer')
  })
  it('does not scan on Loading LCR Container, and has no Quantity there', () => {
    expect(loadingLcrContainer.scanList.mode).toBe('retrieve')
    expect(loadingLcrContainer.fields.map((field) => field.id)).not.toContain('quantity')
  })
  it('checks the Material of Loading LCR Container against the IWI, which is stricter than the Material of the other two', () => {
    expect(fieldOf(loadingLcrContainer, 'material').lookup?.check).toBe('materialInIwi')
    expect(fieldOf(loadingLcrContainer, 'material').lookup?.notFound.en).toBe('Material not Valid')
    expect(fieldOf(loadingIwi, 'material').lookup?.check).toBe('material')
    expect(fieldOf(loadingLcrBreakbulk, 'material').lookup?.notFound.en).toBe('Material not found')
  })
  it('checks the IWI No. against the warehouse, plant, SLoc and source storage type, as PRD D.1 lists them', () => {
    const lookup = fieldOf(loadingLcrContainer, 'iwiNo').lookup
    expect(lookup?.check).toBe('iwi')
    expect(lookup?.params).toEqual(['whCode', 'plant', 'sloc', 'sourceStorage'])
    expect(lookup?.notFound.en).toBe('IWI No. not valid')
  })
  it('retrieves the batches of the IWI with the same fields and the IWI and the material', () => {
    const list = loadingLcrContainer.scanList
    expect(list.mode === 'retrieve' ? list.load.params : null).toEqual([
      'whCode',
      'plant',
      'sloc',
      'sourceStorage',
      'iwiNo',
      'material',
    ])
  })
  it('types the numbers that are typed as text with a numeric keyboard, so that leading zeros stay', () => {
    for (const [spec, id] of [
      [loadingLcrContainer, 'containerId'],
      [loadingLcrBreakbulk, 'odNumber'],
      [loadingLcrBreakbulk, 'odItem'],
      [loadingIwi, 'sloc'],
    ] as const) {
      const field = fieldOf(spec, id)
      expect(field.kind === 'text' ? field.keyboard : null).toBe('numeric')
    }
  })
  it('keeps the IWI No on the normal keyboard, because an IWI number such as IWI5100-2612-1430 has letters', () => {
    const field = fieldOf(loadingLcrContainer, 'iwiNo')
    expect(field.kind === 'text' ? field.keyboard : null).toBeUndefined()
  })
  it('scans against the Quantity on both scanning screens, and uses the same batch check', () => {
    for (const spec of [loadingIwi, loadingLcrBreakbulk]) {
      expect(spec.scanList.mode === 'scan' ? spec.scanList.target : null).toBe('quantity')
      expect(spec.scanList.mode === 'scan' ? spec.scanList.input.lookup.notFound.en : null).toBe(
        'Batch not in inventory',
      )
    }
  })
  it('is only for a user with warehouse A01 and the Loading flag X, on all three', () => {
    for (const spec of Object.values(SPECS)) {
      expect(spec.visibleWhen).toEqual([
        { user: 'whCode', equals: 'A01' },
        { user: 'loading', equals: 'X' },
      ])
    }
  })
  it('posts all three to one place, and the server tells them apart by the loading type', () => {
    expect(new Set(Object.values(SPECS).map((spec) => spec.post.path)).size).toBe(1)
    expect(Object.values(SPECS).map((spec) => spec.post.loadingType)).toEqual([1, 2, 3])
  })
})
