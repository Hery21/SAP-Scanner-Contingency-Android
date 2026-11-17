import { SCREENS } from '../modules/registry'
import { F } from './fields'
import {
  UNTOUCHED,
  chosenValue,
  isLocked,
  keyboardOf,
  labelOfValue,
  optionsOf,
  sheetRows,
  shownErrors,
  submit,
  touch,
} from './formModel'
import type { FieldDef, Option, SelectFieldDef, UserProfile } from './types'

const USER: UserProfile = { whCode: 'A01', whLoc: 'L01', loading: 'X' }
const NO_USER: UserProfile = { whCode: '', whLoc: '', loading: '' }
const GRADES: readonly Option[] = [
  { value: 'SG1', label: { en: 'SG1', id: 'SG1' } },
  { value: 'SG2', label: { en: 'SG2 - Export', id: 'SG2 - Ekspor' } },
]
const PORTS = F.portId.options.options

describe('optionsOf', () => {
  it('gives the list of a dropdown that has its own list, in its order, whoever the user is', () => {
    expect(optionsOf(F.plant, USER, GRADES).map((option) => option.value)).toEqual([
      '5100',
      '5103',
      '5120',
    ])
    expect(optionsOf(F.plant, NO_USER, [])).toBe(F.plant.options.options)
  })
  it('gives the storage types and the printers and the ports of the PRD', () => {
    expect(optionsOf(F.sourceStorage, USER, []).map((o) => o.value)).toEqual([
      'MKW',
      'MKC',
      'PFW',
      'PFC',
    ])
    expect(optionsOf(F.printer, USER, []).map((o) => o.value)).toEqual(['KC19', 'KC21', 'KC24'])
    expect(optionsOf(F.portId, USER, []).map((o) => o.value)).toEqual(['IDKRC', 'IDFTG'])
  })
  it('gives the one choice that the user brings for WH Code, and for WH Location', () => {
    expect(optionsOf(F.whCode, USER, GRADES)).toEqual([
      { value: 'A01', label: { en: 'A01', id: 'A01' } },
    ])
    expect(optionsOf(F.whLoc, USER, GRADES)).toEqual([
      { value: 'L01', label: { en: 'L01', id: 'L01' } },
    ])
  })
  it("gives no choice for a user who has none: the user is not given somebody else's", () => {
    expect(optionsOf(F.whCode, NO_USER, GRADES)).toEqual([])
    expect(optionsOf(F.whLoc, NO_USER, GRADES)).toEqual([])
    expect(optionsOf(F.whCode, { ...USER, whCode: '' }, GRADES)).toEqual([])
  })
  it('gives the list that the server gave for the special grades, and nothing until it has been given', () => {
    expect(optionsOf(F.specialGrade, USER, GRADES)).toBe(GRADES)
    expect(optionsOf(F.specialGrade, USER, [])).toEqual([])
  })
  it('answers every dropdown of every screen without a problem', () => {
    for (const screen of SCREENS) {
      for (const field of screen.fields) {
        if (field.kind === 'select')
          expect(Array.isArray(optionsOf(field, USER, GRADES))).toBe(true)
      }
    }
  })
  it('does not change what it is given', () => {
    const before = JSON.stringify(GRADES)
    optionsOf(F.specialGrade, USER, GRADES)
    expect(JSON.stringify(GRADES)).toBe(before)
  })
})

describe('isLocked', () => {
  it('locks the fields that come from the user, and only those', () => {
    expect(isLocked(F.whCode)).toBe(true)
    expect(isLocked(F.whLoc)).toBe(true)
    for (const field of [
      F.plant,
      F.specialGrade,
      F.sourceStorage,
      F.sloc,
      F.quantity,
      F.material,
      F.transId,
    ]) {
      expect(isLocked(field)).toBe(false)
    }
  })
  it('locks exactly the fields that come from the user on every screen', () => {
    for (const screen of SCREENS) {
      for (const field of screen.fields) {
        expect({ id: field.id, locked: isLocked(field) }).toEqual({
          id: field.id,
          locked: field.kind === 'select' && field.options.from === 'user',
        })
      }
    }
  })
  it('locks a field that is not a dropdown never', () => {
    const text: FieldDef = { id: 'x', kind: 'text', label: { en: 'X', id: 'X' } }
    expect(isLocked(text)).toBe(false)
  })
})

describe('labelOfValue', () => {
  it('gives the label of the choice in the language that is asked for', () => {
    expect(labelOfValue(GRADES, 'SG2', 'en')).toBe('SG2 - Export')
    expect(labelOfValue(GRADES, 'SG2', 'id')).toBe('SG2 - Ekspor')
  })
  it('gives the port with its name, and the container type with its size', () => {
    expect(labelOfValue(PORTS, 'IDKRC', 'en')).toBe('IDKRC - Kerinci')
    expect(labelOfValue(F.containerType.options.options, '999999940', 'id')).toBe('40FT')
  })
  it('gives the value as it is when it is not among the choices, such as before the list of the server has come', () => {
    expect(labelOfValue([], 'SG1', 'en')).toBe('SG1')
    expect(labelOfValue(GRADES, 'SG9', 'id')).toBe('SG9')
  })
  it('gives nothing for no value, when no choice has an empty value', () => {
    expect(labelOfValue(GRADES, '', 'en')).toBe('')
  })
  it('compares the value exactly: 007 is not 7 and a is not A', () => {
    const options: Option[] = [{ value: '007', label: { en: 'Seven', id: 'Tujuh' } }]
    expect(labelOfValue(options, '7', 'en')).toBe('7')
    expect(labelOfValue(options, '007', 'en')).toBe('Seven')
    expect(labelOfValue([{ value: 'A', label: { en: 'Big', id: 'Besar' } }], 'a', 'en')).toBe('a')
  })
})

describe('sheetRows', () => {
  it('has a row for each choice, in order, with the label in the language of the moment', () => {
    expect(sheetRows(GRADES, '', 'id').map((row) => row.label)).toEqual(['SG1', 'SG2 - Ekspor'])
    expect(sheetRows(GRADES, '', 'en').map((row) => row.value)).toEqual(['SG1', 'SG2'])
  })
  it('marks the chosen row, and only that one', () => {
    expect(sheetRows(GRADES, 'SG2', 'en').map((row) => row.selected)).toEqual([false, true])
    expect(sheetRows(GRADES, 'SG1', 'en').map((row) => row.selected)).toEqual([true, false])
  })
  it('marks no row when nothing is chosen, or when the value is not a choice', () => {
    expect(sheetRows(GRADES, '', 'en').some((row) => row.selected)).toBe(false)
    expect(sheetRows(GRADES, 'SG9', 'en').some((row) => row.selected)).toBe(false)
  })
  it('has no row for no choice', () => {
    expect(sheetRows([], 'x', 'en')).toEqual([])
  })
})

describe('chosenValue', () => {
  it('keeps a value that is one of the choices', () => {
    expect(chosenValue(GRADES, 'SG2')).toBe('SG2')
  })
  it('refuses a value that is not one of the choices, with null', () => {
    expect(chosenValue(GRADES, 'SG9')).toBeNull()
    expect(chosenValue(GRADES, '')).toBeNull()
    expect(chosenValue([], 'SG1')).toBeNull()
  })
  it('compares exactly', () => {
    expect(chosenValue(GRADES, 'sg1')).toBeNull()
  })
})

describe('keyboardOf', () => {
  it('opens the number keyboard for a numeric field', () => {
    for (const field of [F.sloc, F.quantity, F.odNumber, F.odItem, F.containerId]) {
      expect(keyboardOf(field)).toBe('number-pad')
    }
  })
  it('opens the normal keyboard for the other text fields, and for a dropdown', () => {
    for (const field of [
      F.transId,
      F.deliverTo,
      F.material,
      F.notaNo,
      F.sealNo,
      F.plant,
      F.whCode,
    ]) {
      expect(keyboardOf(field)).toBe('default')
    }
  })
  it('opens the normal keyboard for a text field that says default, and for a password', () => {
    const base = { id: 'x', kind: 'text', label: { en: 'X', id: 'X' } } as const
    expect(keyboardOf({ ...base, keyboard: 'default' })).toBe('default')
    expect(keyboardOf({ ...base, secure: true })).toBe('default')
  })
  it('gives the number keyboard to exactly the fields that are numeric, on every screen', () => {
    for (const screen of SCREENS) {
      for (const field of screen.fields) {
        const numeric = field.kind === 'text' && field.keyboard === 'numeric'
        expect({ id: field.id, kind: keyboardOf(field) }).toEqual({
          id: field.id,
          kind: numeric ? 'number-pad' : 'default',
        })
      }
    }
  })
})

describe('touch and submit', () => {
  it('starts with nothing touched and nothing submitted', () => {
    expect(UNTOUCHED).toEqual({ touched: [], submitted: false })
  })
  it('remembers a field that the operator has left, in the order that they were left', () => {
    const state = touch(touch(UNTOUCHED, 'plant'), 'sloc')
    expect(state.touched).toEqual(['plant', 'sloc'])
  })
  it('gives the same state back for a field that is already touched', () => {
    const once = touch(UNTOUCHED, 'plant')
    expect(touch(once, 'plant')).toBe(once)
  })
  it('does not change the state that it is given', () => {
    touch(UNTOUCHED, 'plant')
    submit(UNTOUCHED)
    expect(UNTOUCHED).toEqual({ touched: [], submitted: false })
  })
  it('remembers a submit, and keeps what was touched', () => {
    const state = submit(touch(UNTOUCHED, 'plant'))
    expect(state).toEqual({ touched: ['plant'], submitted: true })
  })
  it('gives the same state back for a form that was already submitted', () => {
    const done = submit(UNTOUCHED)
    expect(submit(done)).toBe(done)
  })
  it('keeps the submit when a field is touched afterwards', () => {
    expect(touch(submit(UNTOUCHED), 'plant').submitted).toBe(true)
  })
})

describe('shownErrors', () => {
  const fields = [F.whCode, F.plant, F.sloc, F.quantity]
  const empty = { whCode: 'A01', plant: '', sloc: '1201', quantity: '' }
  it('shows no error on a form that was just opened, although it is not valid', () => {
    expect(shownErrors(fields, empty, UNTOUCHED)).toEqual({})
  })
  it('shows the error of a field that was left, and no other', () => {
    expect(Object.keys(shownErrors(fields, empty, touch(UNTOUCHED, 'plant')))).toEqual(['plant'])
  })
  it('shows no error for a field that was left and is valid', () => {
    expect(shownErrors(fields, empty, touch(UNTOUCHED, 'sloc'))).toEqual({})
  })
  it('shows every error once the form was submitted', () => {
    expect(Object.keys(shownErrors(fields, empty, submit(UNTOUCHED)))).toEqual([
      'plant',
      'quantity',
    ])
  })
  it('shows no error on a submitted form that is valid', () => {
    const full = { whCode: 'A01', plant: '5100', sloc: '1201', quantity: '3' }
    expect(shownErrors(fields, full, submit(UNTOUCHED))).toEqual({})
  })
  it('shows the error in both languages, as the engine words it', () => {
    expect(shownErrors(fields, empty, touch(UNTOUCHED, 'quantity')).quantity).toEqual({
      en: 'Quantity is required',
      id: 'Jumlah wajib diisi',
    })
  })
  it('shows an error that goes away when the value is fixed, with nothing left to forget', () => {
    const state = touch(UNTOUCHED, 'plant')
    expect(Object.keys(shownErrors(fields, empty, state))).toEqual(['plant'])
    expect(shownErrors(fields, { ...empty, plant: '5100' }, state)).toEqual({})
  })
  it('does not show the error of a locked field that the operator cannot touch, before the form is submitted', () => {
    const state = touch(UNTOUCHED, 'plant')
    expect(shownErrors(fields, { ...empty, whCode: '' }, state).whCode).toBeUndefined()
    expect(shownErrors(fields, { ...empty, whCode: '' }, submit(UNTOUCHED)).whCode).toBeDefined()
  })
  it('works for a dropdown with a value that is not one of its choices, after it was left', () => {
    const select: SelectFieldDef = F.plant
    const state = touch(UNTOUCHED, select.id)
    expect(shownErrors([select], { plant: '5999' }, state).plant?.en).toBe('Choose Plant')
  })
})
