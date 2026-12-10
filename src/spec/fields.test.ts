import { F, lookup } from './fields'
import type { FieldDef, Localized } from './types'

const fields = Object.entries(F) as [string, FieldDef][]
const bilingual = (text: Localized) =>
  text.en.trim() !== '' &&
  text.id.trim() !== '' &&
  text.en === text.en.trim() &&
  text.id === text.id.trim()

// The 19 fields of the PRD that more than one screen has, or that one screen has and that a second one is likely to want. IWI No. is written inside its
// screen. Batch is the scan input of a screen, not a field.
const LIBRARY_LABELS = [
  'DO TRN',
  'IWI TRN',
  'Tare Weight',
  'Target Quantity',
  'Destination Bin',
  'Dest Plant',
  'Prod Line',
  'Product Aging',
  'Aging Gap',
  'Container ID',
  'Container Type',
  'Deliver To',
  'Destination Storage Type',
  'Material Number',
  'Nota No',
  'OD Item Number',
  'OD Number',
  'Plant',
  'Port Id',
  'Printer',
  'Quantity',
  'Seal No',
  'SLoc',
  'Source Storage Type',
  'Special Grade',
  'Trans ID',
  'WH Code',
  'WH Location',
]

describe('the field library', () => {
  it('has the fields of the PRD', () => {
    expect(fields.map(([, field]) => field.label.en).sort()).toEqual([...LIBRARY_LABELS].sort())
  })
  it.each(fields)(
    '%s: the key is the id of the field, because a screen reads values by id',
    (key, field) => {
      expect(field.id).toBe(key)
    },
  )
  it('has no two fields with the same id', () => {
    const ids = fields.map(([, field]) => field.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
  it.each(fields)(
    '%s: has a label in both languages, with no spaces at the ends',
    (_key, field) => {
      expect(bilingual(field.label)).toBe(true)
    },
  )
  it('writes the codes the same in both languages: a label that is a code or a technical term is not translated', () => {
    for (const [, field] of fields) {
      if (['plant', 'sloc', 'whCode', 'sealNo'].includes(field.id))
        expect(field.label.id).toBe(field.label.en)
    }
  })
  it('has an id of letters and digits only, starting with a letter, so that it can be a key and a testID', () => {
    for (const [, field] of fields) expect(field.id).toMatch(/^[a-z][A-Za-z0-9]*$/)
  })
})

describe('the dropdowns of the library', () => {
  const selects = fields.filter(([, field]) => field.kind === 'select') as [
    string,
    Extract<FieldDef, { kind: 'select' }>,
  ][]
  const statics = selects.flatMap(([key, field]) =>
    field.options.from === 'static' ? [[key, field.options.options] as const] : [],
  )
  it.each(statics)(
    '%s: has options, with a value and a label in both languages, and no value twice',
    (_key, options) => {
      expect(options.length).toBeGreaterThan(0)
      expect(new Set(options.map((option) => option.value)).size).toBe(options.length)
      for (const option of options) {
        expect(option.value.trim()).not.toBe('')
        expect(bilingual(option.label)).toBe(true)
      }
    },
  )
  it('keeps the lists of the PRD, in its order', () => {
    const list = (id: string) => {
      const field = F[id as keyof typeof F]
      return field.kind === 'select' && field.options.from === 'static'
        ? field.options.options.map((option) => option.value)
        : null
    }
    expect(list('plant')).toEqual(['5100', '5103', '5120'])
    expect(list('sourceStorage')).toEqual(['MKW', 'MKC', 'PFW', 'PFC'])
    expect(list('destStorage')).toEqual(['MKW', 'MKC', 'PFW', 'PFC'])
    expect(list('printer')).toEqual(['KC19', 'KC21', 'KC24'])
    expect(list('portId')).toEqual(['IDKRC', 'IDFTG'])
    expect(list('containerType')).toEqual(['999999920', '999999940'])
  })
  it('shows the size of a container, and the name of a port, next to the code that is sent', () => {
    const type = F.containerType.options.options
    expect(type.map((option) => option.label.en)).toEqual(['20FT', '40FT'])
    expect(F.portId.options.options.map((option) => option.label.en)).toEqual([
      'IDKRC - Kerinci',
      'IDFTG - Futong',
    ])
  })
  it('takes WH Code and WH Location from the user, and Special Grade from the server', () => {
    expect(F.whCode.options).toEqual({ from: 'user', key: 'whCode' })
    expect(F.whLoc.options).toEqual({ from: 'user', key: 'whLoc' })
    expect(F.specialGrade.options).toEqual({ from: 'master', table: 'specialGrade' })
  })
})

describe('the text fields of the library', () => {
  it('starts SLoc as 1201, with a numeric keyboard', () => {
    expect(F.sloc.default).toBe('1201')
    expect(F.sloc.keyboard).toBe('numeric')
  })
  it('gives a typed number a numeric keyboard and keeps it as text', () => {
    for (const field of [F.sloc, F.odNumber, F.odItem, F.containerId, F.quantity]) {
      expect(field.kind).toBe('text')
      expect(field.keyboard).toBe('numeric')
    }
  })
  it('limits what is typed only in the number fields: Quantity and Target Quantity are whole numbers above 0', () => {
    expect(F.quantity.pattern).toBe('^[1-9][0-9]*$')
    for (const [, field] of fields) {
      const numbers = ['quantity', 'targetQuantity', 'tareWeight', 'prodAging', 'agingGap']
      if (field.kind === 'text' && !numbers.includes(field.id))
        expect(field.pattern).toBeUndefined()
    }
  })
  it('has a pattern that is a valid regular expression, for every field that has one', () => {
    for (const [, field] of fields) {
      if (field.kind === 'text' && field.pattern !== undefined)
        expect(() => new RegExp(field.pattern as string)).not.toThrow()
    }
  })
})

describe('the server checks of the library', () => {
  it('has a message in both languages for each, as the PRD words it', () => {
    expect(lookup.material.notFound.en).toBe('Material not found')
    expect(lookup.batch.notFound.en).toBe('Batch not in inventory')
    expect(bilingual(lookup.material.notFound)).toBe(true)
    expect(bilingual(lookup.batch.notFound)).toBe(true)
  })
  it('checks the Material against the warehouse and the plant (PRD 3.1)', () => {
    expect(lookup.material.check).toBe('material')
    expect(lookup.material.params).toEqual(['whCode', 'plant'])
    expect(F.material.lookup).toBe(lookup.material)
  })
  it('checks a Batch against warehouse, plant, SLoc, material and special grade (PRD 3.1)', () => {
    expect(lookup.batch.check).toBe('batch')
    expect(lookup.batch.params).toEqual(['whCode', 'plant', 'sloc', 'material', 'specialGrade'])
  })
})
