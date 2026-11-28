import type { FieldDef, Option, ScreenSpec } from '../../spec/types'
import * as fields from '../../spec/fields'
import { emitScreenFile } from './emit'
import { loadModule } from './menuBuilder.testSupport'
import { aprLoadingExample, aprLoadingTwo } from './menuBuilder.fixtures'
import type { BuilderState } from './model'
import {
  LIBRARY_FIELDS,
  LIBRARY_LOOKUPS,
  addField,
  freeLoadingType,
  moveField,
  newScreen,
  newSelectField,
  newTextField,
  removeField,
  replaceField,
  setListMode,
} from './screenEdit'
import { validateState, type Surroundings } from './validate'

const AROUND: Surroundings = {
  handwrittenScreenIds: [],
  handwrittenCategoryIds: ['pulp'],
  iconNames: ['apr'],
}
const TITLE = { en: 'Loading New', id: 'Muat Baru' }
const idsOf = (spec: ScreenSpec): string[] => spec.fields.map((field) => field.id)
const inApr = (spec: ScreenSpec): BuilderState => [
  { id: 'apr', title: { en: 'APR', id: 'APR' }, children: [{ kind: 'screen', spec }] },
]

describe('the library that the builder offers', () => {
  it('offers the fields of src/spec/fields.ts, each with the key that the screen files use', () => {
    const keys = LIBRARY_FIELDS.map((entry) => entry.key)
    for (const key of ['whCode', 'whLoc', 'plant', 'sloc', 'material', 'specialGrade', 'quantity'])
      expect(keys).toContain(key)
    expect(LIBRARY_FIELDS.find((entry) => entry.key === 'whCode')?.field.kind).toBe('select')
    expect(LIBRARY_FIELDS.find((entry) => entry.key === 'sloc')?.field.kind).toBe('text')
  })

  it('offers fields that have a label in both languages and an id', () => {
    for (const { field } of LIBRARY_FIELDS) {
      expect(field.id.length).toBeGreaterThan(0)
      expect(field.label.en.length).toBeGreaterThan(0)
      expect(field.label.id.length).toBeGreaterThan(0)
    }
  })

  it('offers the checks of src/spec/fields.ts', () => {
    expect(LIBRARY_LOOKUPS.map((entry) => entry.key)).toContain('material')
    expect(LIBRARY_LOOKUPS.map((entry) => entry.key)).toContain('batch')
    expect(LIBRARY_LOOKUPS.find((entry) => entry.key === 'batch')?.check.check).toBe('batch')
  })
})

describe('freeLoadingType', () => {
  it('gives the first of the five that is not taken', () => {
    expect(freeLoadingType([])).toBe(1)
    expect(freeLoadingType([1, 2, 3])).toBe(4)
    expect(freeLoadingType([1, 3, 4])).toBe(2)
    expect(freeLoadingType([2, 3])).toBe(1)
  })

  it('gives 1 when all five are taken, and leaves the check to say so', () => {
    expect(freeLoadingType([1, 2, 3, 4, 5])).toBe(1)
  })
})

describe('newScreen', () => {
  const spec = newScreen('apr', 'loadingNew', TITLE, 4)

  it('has the id of the category and the name, the title, and the loading type that it was given', () => {
    expect(spec.id).toBe('apr.loadingNew')
    expect(spec.title).toEqual(TITLE)
    expect(spec.post.loadingType).toBe(4)
    expect(spec.post.path).toBe('/api/v1/pulp/loadings')
  })

  it('has the number of the document in both success texts', () => {
    expect(spec.post.success.en).toContain('{docId}')
    expect(spec.post.success.id).toContain('{docId}')
    expect(spec.post.success.en).toContain('Loading New')
    expect(spec.post.success.id).toContain('Muat Baru')
  })

  it('has no error and no warning from the check of the builder', () => {
    expect(validateState(inApr(spec), AROUND)).toEqual([])
  })

  it('is written out as a file that is read back as the same screen', () => {
    const loaded = loadModule(emitScreenFile(spec), { '../../spec/fields': fields })
    expect(Object.values(loaded)).toEqual([spec])
  })

  it('is not a screen that another screen shares: each call is a new object', () => {
    expect(newScreen('apr', 'loadingNew', TITLE, 4)).toEqual(spec)
    expect(newScreen('apr', 'loadingNew', TITLE, 4).fields).not.toBe(spec.fields)
  })
})

describe('the fields of a screen', () => {
  it('adds a field at the end, or before the field at a place', () => {
    const extra = newTextField('note', { en: 'Note', id: 'Catatan' })
    expect(idsOf(addField(aprLoadingTwo, extra))).toEqual([...idsOf(aprLoadingTwo), 'note'])
    expect(idsOf(addField(aprLoadingTwo, extra, 0))).toEqual(['note', ...idsOf(aprLoadingTwo)])
    expect(idsOf(addField(aprLoadingTwo, extra, 2))).toEqual([
      'whCode',
      'whLoc',
      'note',
      'plant',
      'sloc',
      'ticketNo',
    ])
  })

  it('takes a field out, and leaves the screen as it is when there is no such field', () => {
    expect(idsOf(removeField(aprLoadingTwo, 'plant'))).toEqual([
      'whCode',
      'whLoc',
      'sloc',
      'ticketNo',
    ])
    expect(removeField(aprLoadingTwo, 'nope')).toEqual(aprLoadingTwo)
  })

  it('replaces a field in the place where it is', () => {
    const changed: FieldDef = {
      id: 'plant',
      kind: 'text',
      label: { en: 'Plant', id: 'Pabrik' },
      keyboard: 'numeric',
    }
    const next = replaceField(aprLoadingTwo, 'plant', changed)
    expect(idsOf(next)).toEqual(idsOf(aprLoadingTwo))
    expect(next.fields[2]).toEqual(changed)
  })

  it('moves a field one place up and down', () => {
    expect(idsOf(moveField(aprLoadingTwo, 'plant', -1))).toEqual([
      'whCode',
      'plant',
      'whLoc',
      'sloc',
      'ticketNo',
    ])
    expect(idsOf(moveField(aprLoadingTwo, 'plant', 1))).toEqual([
      'whCode',
      'whLoc',
      'sloc',
      'plant',
      'ticketNo',
    ])
  })

  it('leaves the screen as it is when the first field goes up, the last goes down, or there is no such field', () => {
    expect(moveField(aprLoadingTwo, 'whCode', -1)).toBe(aprLoadingTwo)
    expect(moveField(aprLoadingTwo, 'ticketNo', 1)).toBe(aprLoadingTwo)
    expect(moveField(aprLoadingTwo, 'nope', 1)).toBe(aprLoadingTwo)
  })

  it('builds a text field and a dropdown with a list of its own, that the check of the builder accepts', () => {
    const options: Option[] = [
      { value: 'A', label: { en: 'Morning', id: 'Pagi' } },
      { value: 'B', label: { en: 'Night', id: 'Malam' } },
    ]
    const select = newSelectField('shift', { en: 'Shift', id: 'Shift' }, options)
    expect(select).toEqual({
      id: 'shift',
      kind: 'select',
      label: { en: 'Shift', id: 'Shift' },
      options: { from: 'static', options },
    })
    const spec = addField(
      addField(newScreen('apr', 'loadingNew', TITLE, 4), select),
      newTextField('note', { en: 'Note', id: 'Catatan' }),
    )
    expect(validateState(inApr(spec), AROUND)).toEqual([])
  })

  it('does not change the screen that came in', () => {
    const snapshot = JSON.stringify(aprLoadingTwo)
    addField(aprLoadingTwo, newTextField('x', { en: 'X', id: 'X' }))
    removeField(aprLoadingTwo, 'plant')
    moveField(aprLoadingTwo, 'plant', 1)
    replaceField(aprLoadingTwo, 'plant', newTextField('plant', { en: 'P', id: 'P' }))
    expect(JSON.stringify(aprLoadingTwo)).toBe(snapshot)
  })
})

describe('setListMode', () => {
  it('turns a scan into the batches that the server gives, with no field sent yet', () => {
    const next = setListMode(aprLoadingExample, 'retrieve')
    expect(next.scanList.mode).toBe('retrieve')
    expect(next.scanList.mode === 'retrieve' ? next.scanList.load : null).toEqual({
      check: 'batchesByIwi',
      params: [],
      notFound: { en: 'No batches found', id: 'Batch tidak ditemukan' },
    })
    expect(next.fields).toEqual(aprLoadingExample.fields)
    expect(
      validateState(inApr(next), AROUND).filter((problem) => problem.level === 'error'),
    ).toEqual([])
  })

  it('turns the batches of the server into a scan counted against the quantity, if the screen has one', () => {
    const next = setListMode(setListMode(aprLoadingExample, 'retrieve'), 'scan')
    expect(next.scanList.mode === 'scan' ? next.scanList.target : null).toBe('quantity')
    expect(next.scanList.mode === 'scan' ? next.scanList.input.lookup.check : null).toBe('batch')
  })

  it('counts against the first text field when there is no quantity, and against nothing when there is no text field', () => {
    const noQuantity = setListMode(aprLoadingTwo, 'scan')
    expect(noQuantity.scanList.mode === 'scan' ? noQuantity.scanList.target : null).toBe('sloc')
    const noText = setListMode(
      { ...aprLoadingTwo, fields: aprLoadingTwo.fields.filter((field) => field.kind === 'select') },
      'scan',
    )
    expect(noText.scanList.mode === 'scan' ? noText.scanList.target : null).toBe('')
  })

  it('leaves the screen as it is when it already has that mode', () => {
    expect(setListMode(aprLoadingExample, 'scan')).toBe(aprLoadingExample)
    expect(setListMode(aprLoadingTwo, 'retrieve')).toBe(aprLoadingTwo)
  })

  it('writes out as a file that is read back as the same screen, in both modes', () => {
    for (const mode of ['scan', 'retrieve'] as const) {
      const spec = setListMode(newScreen('apr', 'loadingNew', TITLE, 4), mode)
      const loaded = loadModule(emitScreenFile(spec), { '../../spec/fields': fields })
      expect(Object.values(loaded)).toEqual([spec])
    }
  })
})
