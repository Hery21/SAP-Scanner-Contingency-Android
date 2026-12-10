import { signIn } from '../../auth/authClient'
import { callCheck, readCheck } from '../../pulp/pulpClient'
import { lookup } from '../../spec/fields'
import type { Lookup, Values } from '../../spec/types'
import { createMockApiDeps } from './mockDeps'

const NOW = Date.parse('2026-11-17T09:12:30.000Z')

async function ask(user: string, used: Lookup, values: Values) {
  const deps = createMockApiDeps({ now: () => NOW, sleep: () => Promise.resolve() })
  const outcome = await signIn(deps, { userName: user, password: 'x' })
  if (!outcome.ok) throw new Error(outcome.error.code)
  return readCheck(await callCheck(deps, outcome.session.accessToken, used, 'batch', values))
}

const aged: Values = {
  whCode: 'A04',
  plant: '5700',
  sloc: '7201',
  material: '1000234',
  prodLine: 'ALL',
  prodAging: '20',
  agingGap: '15',
}

describe('the mock: the batch checks of the other forms', () => {
  it.each([
    ['B010', 'ALL', { kind: 'valid' }],
    ['B004', 'ALL', { kind: 'invalid', reason: 'AGING' }],
    ['B021', 'ALL', { kind: 'invalid', reason: 'AGING' }],
    ['B010', '2', { kind: 'valid' }],
    ['B010', '1', { kind: 'invalid', reason: 'PRODUCTION_LINE' }],
    ['X1', 'ALL', { kind: 'invalid' }],
  ])('aged: %s on line %s', async (batch, prodLine, answer) => {
    expect(await ask('apr', lookup.batchAged, { ...aged, batch, prodLine })).toEqual(answer)
  })
  it.each([
    [
      'apr',
      lookup.batchNoGrade,
      { whCode: 'A04', plant: '5700', sloc: '1201', material: '1000234' },
    ],
    ['ihp', lookup.batchByPlant, { whCode: 'A05', plant: '5200' }],
    ['ihp', lookup.batchAtSource, { whCode: 'A05', plant: '5200', sourceStorage: '2403' }],
    [
      'apy',
      lookup.batchNoGrade,
      { whCode: 'A06', plant: '5900', sloc: '9201', material: '1000234' },
    ],
  ])('%s may check a batch with only the values of the form', async (user, used, values) => {
    expect(await ask(user, used, { ...values, batch: 'B001' })).toEqual({ kind: 'valid' })
  })
})
