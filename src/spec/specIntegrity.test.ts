import { SCREENS } from '../modules/registry'
import { fieldError, groupBySection } from './engine'
import type { FieldDef, Localized, Lookup, ScreenSpec } from './types'

const bilingual = (text: Localized) => text.en.trim() !== '' && text.id.trim() !== ''
const USER_KEYS = ['whCode', 'whLoc', 'loading']

// Every lookup of a screen: the ones on the fields, the one of the scan input, or the one that retrieves the list.
function lookupsOf(spec: ScreenSpec): { owner: string | null; lookup: Lookup }[] {
  const found: { owner: string | null; lookup: Lookup }[] = spec.fields.flatMap((field) =>
    field.lookup === undefined ? [] : [{ owner: field.id, lookup: field.lookup }],
  )
  if (spec.scanList.mode === 'scan') found.push({ owner: null, lookup: spec.scanList.input.lookup })
  else found.push({ owner: null, lookup: spec.scanList.load })
  return found
}

describe('the screens, whatever they are', () => {
  it('has screens to look at', () => {
    expect(SCREENS.length).toBeGreaterThan(0)
  })
  it('has no two screens with the same id', () => {
    const ids = SCREENS.map((screen) => screen.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
  it('has no two screens with the same loading type, because the server tells the documents apart by it', () => {
    const types = SCREENS.map((screen) => screen.post.loadingType)
    expect(new Set(types).size).toBe(types.length)
  })
})

describe.each(SCREENS.map((screen) => [screen.id, screen] as const))('%s', (_id, spec) => {
  it('has an id of the form menu.name', () => {
    expect(spec.id).toMatch(/^[a-z]+(\.[a-z][A-Za-z0-9]*)+$/)
  })
  it('has a title in both languages', () => {
    expect(bilingual(spec.title)).toBe(true)
  })
  it('has no two fields with the same id', () => {
    const ids = spec.fields.map((field) => field.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
  it('has no field with the id of the scan input, which is not a field of the form', () => {
    if (spec.scanList.mode === 'scan')
      expect(spec.fields.map((field) => field.id)).not.toContain(spec.scanList.input.id)
  })
  it('has a label in both languages for every field and for the scan input', () => {
    for (const field of spec.fields) expect(bilingual(field.label)).toBe(true)
    if (spec.scanList.mode === 'scan') expect(bilingual(spec.scanList.input.label)).toBe(true)
  })
  it('makes every field mandatory, as the PRD does: an empty field has an error', () => {
    for (const field of spec.fields) expect(fieldError(field, '')).not.toBeNull()
  })
  it('has options in the dropdowns that have their own list, and values that are not empty', () => {
    for (const field of spec.fields) {
      if (field.kind === 'select' && field.options.from === 'static') {
        expect(field.options.options.length).toBeGreaterThan(0)
        for (const option of field.options.options) expect(option.value).not.toBe('')
      }
    }
  })
  it('takes a field that comes from the user from a key of the user', () => {
    for (const field of spec.fields) {
      if (field.kind === 'select' && field.options.from === 'user')
        expect(USER_KEYS).toContain(field.options.key)
    }
  })
  it('takes WH Code and WH Location from the user wherever the screen has them, and never asks the operator to type them', () => {
    for (const field of spec.fields as readonly FieldDef[]) {
      if (field.id === 'whCode')
        expect(
          field.kind === 'select' &&
            field.options.from === 'user' &&
            field.options.key === 'whCode',
        ).toBe(true)
      if (field.id === 'whLoc')
        expect(
          field.kind === 'select' && field.options.from === 'user' && field.options.key === 'whLoc',
        ).toBe(true)
    }
  })
  it('names, in every server check, only fields that are on the screen, and not the field that the check belongs to', () => {
    const ids = spec.fields.map((field) => field.id)
    for (const { owner, lookup } of lookupsOf(spec)) {
      expect(lookup.params.length).toBeGreaterThan(0)
      for (const param of lookup.params) {
        expect(ids).toContain(param)
        expect(param).not.toBe(owner)
      }
      expect(bilingual(lookup.notFound)).toBe(true)
    }
  })
  it('puts every field in a card of the form', () => {
    for (const field of spec.fields) expect(field.section).toBeDefined()
  })
  it('asks a server check only about fields that come before it on the form, so that the operator fills them first', () => {
    const order = groupBySection(spec.fields).flatMap((group) =>
      group.fields.map((field) => field.id),
    )
    for (const { owner, lookup } of lookupsOf(spec)) {
      if (owner === null) continue
      for (const param of lookup.params)
        expect(order.indexOf(param)).toBeLessThan(order.indexOf(owner))
    }
  })
  it('counts the batches against a field of the form that is a whole number above 0, when it scans', () => {
    if (spec.scanList.mode !== 'scan') return
    const target = spec.fields.find(
      (field) => field.id === (spec.scanList.mode === 'scan' ? spec.scanList.target : ''),
    )
    expect(target?.kind).toBe('text')
    expect(target?.kind === 'text' ? target.pattern : null).toBe('^[1-9][0-9]*$')
  })
  it('has no Quantity to scan against when it retrieves the batches', () => {
    if (spec.scanList.mode === 'retrieve')
      expect(spec.fields.map((field) => field.id)).not.toContain('quantity')
  })
  it('posts to the API of this version, and says the document number in the success text, in both languages', () => {
    expect(spec.post.path).toMatch(/^\/api\/v1\/[a-z/-]+$/)
    expect(spec.post.success.en).toContain('{docId}')
    expect(spec.post.success.id).toContain('{docId}')
  })
  it('has a loading type that is one of the five of the PRD', () => {
    expect([1, 2, 3, 4, 5]).toContain(spec.post.loadingType)
  })
  it('is for the users that the PRD names: a warehouse and the Loading flag', () => {
    for (const condition of spec.visibleWhen ?? []) {
      expect(USER_KEYS).toContain(condition.user)
      expect(condition.equals).not.toBe('')
    }
  })
})
