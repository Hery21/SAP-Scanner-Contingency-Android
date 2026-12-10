import { blockers, formErrors } from './engine'
import { F, withOptions } from './fields'
import type { FieldDef } from './types'

const source = withOptions(F.sourceStorage, ['2403', '2404'])
const destination = { ...withOptions(F.destStorage, ['2403', '2404']), differsFrom: source.id }
const FIELDS: readonly FieldDef[] = [source, destination]

describe('a dropdown that must differ from another', () => {
  it('is wrong while both hold the same value, and stops the scan', () => {
    const same = { sourceStorage: '2403', destStorage: '2403' }
    expect(formErrors(FIELDS, same).destStorage).toEqual({
      en: 'Choose a different Destination Storage Type',
      id: 'Pilih Destination Storage Type yang berbeda',
    })
    expect(blockers(FIELDS, same, {})).toEqual(['destStorage'])
  })
  it('is right with two different values', () => {
    expect(formErrors(FIELDS, { sourceStorage: '2403', destStorage: '2404' })).toEqual({})
  })
})
