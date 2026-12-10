import { fieldError } from './engine'
import { F, lookup, withOptions } from './fields'
import { PULP_ACCESS, loadingIn } from './userProfile'

describe('who may open a screen', () => {
  it('asks for the Loading flag, and for the warehouse when one is given', () => {
    expect(loadingIn()).toEqual([{ user: 'loading', equals: 'X' }])
    expect(loadingIn('A04')).toEqual([
      { user: 'whCode', equals: 'A04' },
      { user: 'loading', equals: 'X' },
    ])
    expect(PULP_ACCESS).toEqual(loadingIn('A01'))
  })
})

describe('a field with its own choices', () => {
  it('keeps the field and replaces the choices', () => {
    const plant = withOptions(F.plant, ['5700'])
    expect(plant.label).toBe(F.plant.label)
    expect(plant.options).toEqual({
      from: 'static',
      options: [{ value: '5700', label: { en: '5700', id: '5700' } }],
    })
  })
})

describe('the new fields', () => {
  it.each([
    ['tareWeight', '12.5', null],
    ['tareWeight', '12,5', 'Tare Weight is not valid'],
    ['targetQuantity', '0', 'Target Quantity is not valid'],
    ['prodAging', '30', null],
    ['agingGap', 'x', 'Aging Gap is not valid'],
  ] as const)('%s = %s', (id, value, error) => {
    expect(fieldError(F[id], value)?.en ?? null).toBe(error)
  })
  it('has the other new fields', () => {
    expect([F.doTrn, F.iwiTrn, F.destBin].map((field) => field.label.en)).toEqual([
      'DO TRN',
      'IWI TRN',
      'Destination Bin',
    ])
    expect(F.prodLine.options).toMatchObject({
      options: ['1', '2', '3', '4', 'ALL'].map((value) => ({ value })),
    })
    expect(F.destPlant.options).toMatchObject({
      options: ['5200', '5220', '5230', '5700'].map((value) => ({ value })),
    })
  })
})

describe('the batch lookups', () => {
  it('sends the values that each form has', () => {
    expect(lookup.batchNoGrade.params).toEqual(['whCode', 'plant', 'sloc', 'material'])
    expect(lookup.batchByPlant.params).toEqual(['whCode', 'plant'])
    expect(lookup.batchAtSource.params).toEqual(['whCode', 'plant', 'sourceStorage'])
    expect(lookup.batchAged.params).toEqual([
      'whCode',
      'plant',
      'sloc',
      'material',
      'prodLine',
      'prodAging',
      'agingGap',
    ])
    expect(lookup.batchAged.reasons.AGING.en).toBe('Aging Batch is not valid')
    expect(lookup.batchAged.reasons.PRODUCTION_LINE.en).toBe('Batch is not valid')
  })
})
