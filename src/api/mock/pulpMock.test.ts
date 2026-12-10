import errorExamples from '../../../api/components/examples/errors.json'
import { signIn } from '../../auth/authClient'
import { createAuthController } from '../../auth/authController'
import { createMemoryAdapter, createSessionStore } from '../../auth/sessionStore'
import { SCREENS } from '../../modules/registry'
import {
  callCheck,
  callPostLoading,
  callSpecialGrades,
  readCheck,
  readIwiBatches,
  readPosted,
  readSpecialGrades,
} from '../../pulp/pulpClient'
import { buildPostBody } from '../../spec/engine'
import type { CheckId, Lookup, ScreenSpec, Values } from '../../spec/types'
import { callApi, type ApiClientDeps, type ApiResult } from '../callApi'
import { createMockApiDeps } from './mockDeps'
import { MOCK_BATCH_FIRST, MOCK_BATCH_LAST, PULP_PATHS } from './pulpMock'

// The mock API of the app, asked through the real client and the real screens. What the mock does is what the backend has to do (contract 0.2.0).
const NOW = Date.parse('2026-11-17T09:12:30.000Z')
const SLOW_MS = 40
const noSleep = () => Promise.resolve()

function world() {
  const base = createMockApiDeps({
    now: () => NOW,
    sleep: noSleep,
    slowMs: SLOW_MS,
    timeoutMs: 2000,
  })
  const count = { calls: 0 }
  const deps: ApiClientDeps = {
    ...base,
    fetchImpl: (url, init) => {
      count.calls += 1
      return base.fetchImpl(url, init)
    },
  }
  return { deps, count }
}
async function login(deps: ApiClientDeps, userName = 'operator') {
  const outcome = await signIn(deps, { userName, password: 'a-password' })
  if (!outcome.ok) throw new Error('expected a session, got ' + outcome.error.code)
  return outcome.session
}
async function loggedIn(userName = 'operator') {
  const { deps, count } = world()
  const session = await login(deps, userName)
  return { deps, count, token: session.accessToken, session }
}

const BASE: Values = {
  whCode: 'A01',
  whLoc: 'L01',
  plant: '5100',
  sloc: '1201',
  transId: 'B 9123 XY',
  deliverTo: 'PT Maju',
  sourceStorage: 'MKW',
  destStorage: 'PFW',
  specialGrade: 'SG1',
  printer: 'KC19',
  odNumber: '0080012',
  odItem: '10',
  quantity: '3',
  notaNo: 'N-77',
  material: '1000234',
  portId: 'IDKRC',
  containerId: '00123',
  containerType: '999999940',
  sealNo: 'S-9',
  iwiNo: '17',
}
const spec = (id: string): ScreenSpec => SCREENS.find((screen) => screen.id === id) as ScreenSpec
const batchesFor = (count: number) =>
  Array.from({ length: count }, (_value, at) => 'B' + String(at + 1).padStart(3, '0'))
// The warehouse that a screen belongs to, and the mock user who works there.
const USER_OF: Record<string, string> = { A01: 'operator', A04: 'apr', A05: 'ihp', A06: 'apy' }
const warehouseOf = (screen: ScreenSpec): string =>
  screen.visibleWhen?.find((condition) => condition.user === 'whCode')?.equals ?? 'A01'
// The values of a form that is full, for a screen: the quantity is the number of batches on a screen that counts them.
const valuesFor = (screen: ScreenSpec, count = 3, extra: Values = {}): Values => {
  const values: Record<string, string> = {}
  for (const field of screen.fields) {
    let value = BASE[field.id] ?? field.default ?? '1'
    if (field.kind === 'select' && field.options.from === 'static') {
      const taken = field.differsFrom === undefined ? undefined : values[field.differsFrom]
      const choices = field.options.options
        .map((option) => option.value)
        .filter((choice) => choice !== taken)
      if (!choices.includes(value)) value = choices[0] ?? ''
    }
    values[field.id] = value
  }
  values.whCode = warehouseOf(screen)
  if (screen.scanList.mode === 'scan' && screen.scanList.target !== undefined)
    values[screen.scanList.target] = String(count)
  return { ...values, ...extra }
}

// The lookups of the screens, one for each check, with the id of the value that is checked.
const LOOKUPS = (() => {
  const found: Partial<Record<CheckId, { lookup: Lookup; own: string | null }>> = {}
  for (const screen of SCREENS) {
    for (const field of screen.fields) {
      if (field.lookup !== undefined)
        found[field.lookup.check] ??= { lookup: field.lookup, own: field.id }
    }
    if (screen.scanList.mode === 'scan') {
      found[screen.scanList.input.lookup.check] ??= {
        lookup: screen.scanList.input.lookup,
        own: screen.scanList.input.id,
      }
    } else {
      found[screen.scanList.load.check] ??= { lookup: screen.scanList.load, own: null }
    }
  }
  return found as Record<CheckId, { lookup: Lookup; own: string | null }>
})()

async function check(deps: ApiClientDeps, token: string, id: CheckId, values: Values) {
  const { lookup, own } = LOOKUPS[id]
  return callCheck(deps, token, lookup, own, { ...BASE, ...values })
}
const kindOf = async (deps: ApiClientDeps, token: string, id: CheckId, values: Values) =>
  readCheck(await check(deps, token, id, values)).kind

const problem = (name: string) =>
  (errorExamples as unknown as Record<string, { value: { code: string; status: number } }>)[name]
    ?.value
const failure = (result: ApiResult) => (result.ok ? null : result.error)

describe('the mock: who is asking', () => {
  it.each([['operator'], ['admin'], ['noroles'], ['slow']])(
    'signs %s in with warehouse A01 and the right to load',
    async (name) => {
      const { deps } = world()
      const outcome = await signIn(deps, { userName: name, password: 'x' })
      if (!outcome.ok) throw new Error('expected a session')
      expect(outcome.session.user).toMatchObject({ whCode: 'A01', whLoc: 'L01', loading: true })
    },
  )
  it('signs otherwh in with another warehouse, and noloading in without the right to load', async () => {
    const { deps } = world()
    expect((await login(deps, 'otherwh')).user).toMatchObject({
      whCode: 'B02',
      whLoc: 'L09',
      loading: true,
    })
    expect((await login(deps, 'noloading')).user).toMatchObject({
      whCode: 'A01',
      whLoc: 'L01',
      loading: false,
    })
  })
  it('answers a call without a token with 401 TOKEN_INVALID, on every Pulp path', async () => {
    const { deps } = world()
    for (const [name, path] of Object.entries(PULP_PATHS)) {
      const method = name === 'grades' ? 'GET' : 'POST'
      const result = await callApi(deps, {
        method,
        path,
        ...(method === 'POST' ? { body: {} } : {}),
      })
      expect({ name, error: failure(result) }).toEqual({
        name,
        error: { code: 'TOKEN_INVALID', status: 401 },
      })
    }
  })
  it('answers a token that it did not issue with 401', async () => {
    const { deps } = world()
    const result = await callApi(deps, {
      method: 'GET',
      path: PULP_PATHS.grades,
      accessToken: 'mock-access-token-99',
    })
    expect(failure(result)).toEqual({ code: 'TOKEN_INVALID', status: 401 })
  })
  it('still knows a token after the app reloaded, as a real server would: the stored session must not be thrown out', async () => {
    const first = await loggedIn()
    const second = world()
    expect((await callSpecialGrades(second.deps, first.token)).ok).toBe(true)
  })
  it('still knows who the token was for after a reload: a user without Loading stays refused', async () => {
    const first = await loggedIn('noloading')
    const second = world()
    const result = await check(second.deps, first.token, 'material', { whCode: 'A01' })
    expect(failure(result)).toEqual({ code: 'FORBIDDEN', status: 403 })
  })
  it.each([['noloading'], ['otherwh']])(
    'gives the special grades to %s too: any signed-in user may read them',
    async (name) => {
      const { deps, token } = await loggedIn(name)
      expect((await callSpecialGrades(deps, token)).ok).toBe(true)
    },
  )
  it('answers a check of otherwh about their own warehouse, and refuses the posting of a Pulp screen', async () => {
    const { deps, token } = await loggedIn('otherwh')
    const answered = await check(deps, token, 'material', {
      whCode: 'B02',
      plant: '5100',
      material: '1000234',
    })
    expect(readCheck(answered)).toEqual({ kind: 'valid' })
    const iwi = spec('pulp.loadingIwi')
    const posted = await callPostLoading(
      deps,
      token,
      iwi,
      valuesFor(iwi, 3, { whCode: 'B02' }),
      batchesFor(3),
      'k-1',
    )
    expect(failure(posted)).toEqual({ code: 'FORBIDDEN', status: 403 })
  })
  it.each([['noloading']])(
    'answers %s with 403 on every call of the Pulp screens',
    async (name) => {
      const { deps, token } = await loggedIn(name)
      const iwi = spec('pulp.loadingIwi')
      for (const id of ['material', 'batch', 'iwi', 'materialInIwi', 'batchesByIwi'] as CheckId[]) {
        const result = await check(deps, token, id, {
          whCode: name === 'otherwh' ? 'B02' : 'A01',
          batch: 'B001',
        })
        expect({ id, error: failure(result) }).toEqual({
          id,
          error: { code: 'FORBIDDEN', status: 403 },
        })
      }
      const posted = await callPostLoading(deps, token, iwi, valuesFor(iwi), batchesFor(3), 'k-1')
      expect(failure(posted)).toEqual({ code: 'FORBIDDEN', status: 403 })
    },
  )
  it('answers a call that names another warehouse than the one of the token with 403: the app is not the control', async () => {
    const { deps, token } = await loggedIn()
    const result = await check(deps, token, 'material', { whCode: 'B02' })
    expect(failure(result)).toEqual({ code: 'FORBIDDEN', status: 403 })
    const iwi = spec('pulp.loadingIwi')
    const posted = await callPostLoading(
      deps,
      token,
      iwi,
      valuesFor(iwi, 3, { whCode: 'B02' }),
      batchesFor(3),
      'k-2',
    )
    expect(failure(posted)).toEqual({ code: 'FORBIDDEN', status: 403 })
  })
  it('answers the wrong method with 405, and a path that it does not know with 404', async () => {
    const { deps, token } = await loggedIn()
    expect(
      failure(
        await callApi(deps, { method: 'GET', path: PULP_PATHS.material, accessToken: token }),
      ),
    ).toEqual({ code: 'UNEXPECTED_RESPONSE', status: 405 })
    expect(
      failure(
        await callApi(deps, {
          method: 'POST',
          path: PULP_PATHS.grades,
          body: {},
          accessToken: token,
        }),
      ),
    ).toEqual({ code: 'UNEXPECTED_RESPONSE', status: 405 })
    expect(
      failure(
        await callApi(deps, {
          method: 'POST',
          path: '/api/v1/pulp/nothing',
          body: {},
          accessToken: token,
        }),
      ),
    ).toEqual({ code: 'UNEXPECTED_RESPONSE', status: 404 })
  })
})

describe('the mock: the special grades', () => {
  it('gives SG1, SG2 and SG3 to the dropdown', async () => {
    const { deps, token } = await loggedIn()
    const answer = readSpecialGrades(await callSpecialGrades(deps, token))
    expect(answer.ok ? answer.options.map((option) => option.value) : null).toEqual([
      'SG1',
      'SG2',
      'SG3',
    ])
    expect(answer.ok ? answer.options[1]?.label : null).toEqual({
      en: 'SG2 - Export',
      id: 'SG2 - Export',
    })
  })
})

describe('the mock: the checks', () => {
  const cases: [CheckId, string, Values, 'valid' | 'invalid'][] = [
    ['material', 'a material of the mock', { material: '1000234' }, 'valid'],
    ['material', 'another material of the mock', { material: '1000500' }, 'valid'],
    ['material', 'a material that is not known', { material: '1000236' }, 'invalid'],
    ['material', 'a material with its leading zeros taken off', { material: '234' }, 'invalid'],
    ['batch', 'the first batch', { batch: 'B001' }, 'valid'],
    ['batch', 'a batch in the middle', { batch: 'B100' }, 'valid'],
    ['batch', 'the last batch', { batch: 'B200' }, 'valid'],
    ['batch', 'the batch after the last', { batch: 'B201' }, 'invalid'],
    ['batch', 'batch 0', { batch: 'B000' }, 'invalid'],
    ['batch', 'B999, which the PRD example calls not in inventory', { batch: 'B999' }, 'invalid'],
    ['batch', 'a batch in lower case', { batch: 'b001' }, 'invalid'],
    ['batch', 'a batch with another prefix', { batch: 'X001' }, 'invalid'],
    ['batch', 'a batch with too few digits', { batch: 'B1' }, 'invalid'],
    ['iwi', 'IWI 17', { iwiNo: '17' }, 'valid'],
    ['iwi', 'IWI 18', { iwiNo: '18' }, 'valid'],
    ['iwi', 'IWI 19', { iwiNo: '19' }, 'invalid'],
    ['iwi', 'IWI 17 written with a leading zero', { iwiNo: '017' }, 'invalid'],
    ['materialInIwi', 'the material of IWI 17', { iwiNo: '17', material: '1000234' }, 'valid'],
    ['materialInIwi', 'the material of IWI 18', { iwiNo: '18', material: '1000234' }, 'valid'],
    [
      'materialInIwi',
      'a material that is in the mock but not in the IWI',
      { iwiNo: '17', material: '1000235' },
      'invalid',
    ],
    [
      'materialInIwi',
      'the material of an IWI that does not exist',
      { iwiNo: '19', material: '1000234' },
      'invalid',
    ],
  ]
  it.each(cases)('%s: %s is %s', async (id, _what, values, expected) => {
    const { deps, token } = await loggedIn()
    expect(await kindOf(deps, token, id, values)).toBe(expected)
  })
  it('answers every check that a screen of the registry asks, in the shape that the screen sends it', async () => {
    const { deps, token } = await loggedIn()
    for (const id of ['material', 'batch', 'iwi', 'materialInIwi'] as CheckId[]) {
      const answer = readCheck(await check(deps, token, id, { batch: 'B001' }))
      expect({ id, kind: answer.kind }).toEqual({ id, kind: 'valid' })
    }
  })
  it('refuses a value that is empty with 400 VALIDATION_ERROR: it is not an answer of not valid', async () => {
    const { deps, token } = await loggedIn()
    const answer = readCheck(await check(deps, token, 'material', { material: '' }))
    expect(answer).toEqual({ kind: 'failed', error: { code: 'VALIDATION_ERROR', status: 400 } })
    expect(problem('validationError')?.status).toBe(400)
  })
  it('refuses a body with a key that the contract does not have, or without one that it has', async () => {
    const { deps, token } = await loggedIn()
    const good = { whCode: 'A01', plant: '5100', material: '1000234' }
    const extra = await callApi(deps, {
      method: 'POST',
      path: PULP_PATHS.material,
      body: { ...good, extra: 'x' },
      accessToken: token,
    })
    expect(failure(extra)).toEqual({ code: 'VALIDATION_ERROR', status: 400 })
    const missing = { whCode: good.whCode, material: good.material }
    const short = await callApi(deps, {
      method: 'POST',
      path: PULP_PATHS.material,
      body: missing,
      accessToken: token,
    })
    expect(failure(short)).toEqual({ code: 'VALIDATION_ERROR', status: 400 })
    const notText = await callApi(deps, {
      method: 'POST',
      path: PULP_PATHS.material,
      body: { ...good, plant: 5100 },
      accessToken: token,
    })
    expect(failure(notText)).toEqual({ code: 'VALIDATION_ERROR', status: 400 })
    const notObject = await callApi(deps, {
      method: 'POST',
      path: PULP_PATHS.material,
      body: ['a'],
      accessToken: token,
    })
    expect(failure(notObject)).toEqual({ code: 'VALIDATION_ERROR', status: 400 })
  })
  it('fails like a lost connection for NETDOWN, and makes exactly one call: a check is not repeated', async () => {
    const { deps, token, count } = await loggedIn()
    const before = count.calls
    const answer = readCheck(await check(deps, token, 'batch', { batch: 'NETDOWN' }))
    expect(answer).toEqual({ kind: 'failed', error: { code: 'NETWORK_ERROR', status: null } })
    expect(count.calls - before).toBe(1)
  })
  it('answers SLOW late and valid, so that a screen can be tried against a slow server', async () => {
    const { deps, token } = await loggedIn()
    const started = Date.now()
    expect(await kindOf(deps, token, 'batch', { batch: 'SLOW' })).toBe('valid')
    expect(Date.now() - started).toBeGreaterThanOrEqual(SLOW_MS - 10)
  })
  it('keeps the first and the last valid batch in the constants that the README names', () => {
    expect([MOCK_BATCH_FIRST, MOCK_BATCH_LAST]).toEqual([1, 200])
  })
})

describe('the mock: the batches of an IWI', () => {
  const list = async (values: Values) => {
    const { deps, token } = await loggedIn()
    return readIwiBatches(await check(deps, token, 'batchesByIwi', values))
  }
  it('gives three batches for IWI 17, from the contract example', async () => {
    const answer = await list({ iwiNo: '17' })
    expect(answer.ok ? answer.batches : null).toEqual([
      { batch: 'B001', quantity: 1000 },
      { batch: 'B002', quantity: 1000 },
      { batch: 'B003', quantity: 1000 },
    ])
  })
  it('gives twelve batches for IWI 18, B101 to B112', async () => {
    const answer = await list({ iwiNo: '18' })
    expect(answer.ok ? answer.batches.map((item) => item.batch) : null).toEqual(
      Array.from({ length: 12 }, (_value, at) => 'B' + String(101 + at)),
    )
    expect(answer.ok ? answer.batches.every((item) => item.quantity === 500) : null).toBe(true)
  })
  it('gives none for an IWI that does not exist, and none for another material: an empty list is an answer', async () => {
    expect(await list({ iwiNo: '19' })).toEqual({ ok: true, batches: [] })
    expect(await list({ iwiNo: '17', material: '1000235' })).toEqual({ ok: true, batches: [] })
  })
})

describe.each(SCREENS.map((screen) => [screen.id, screen.post.docPrefix] as const))(
  'the mock: posting %s',
  (id, prefix) => {
    const signedIn = () => loggedIn(USER_OF[warehouseOf(spec(id))])
    const plant = () => valuesFor(spec(id)).plant ?? ''
    // The mock makes a batch conflict, and a test makes another body, by the Trans ID: not every form has one.
    const withTransId = spec(id).fields.some((field) => field.id === 'transId') ? it : it.skip
    const post = (
      deps: ApiClientDeps,
      token: string,
      key: string,
      values?: Values,
      batches = batchesFor(3),
    ) =>
      callPostLoading(
        deps,
        token,
        spec(id),
        values ?? valuesFor(spec(id), batches.length),
        batches,
        key,
      )

    it('makes the document: 201, with a number of the prefix of the type, the plant and a running number', async () => {
      const { deps, token } = await signedIn()
      const answer = readPosted(await post(deps, token, 'key-1'))
      expect(answer).toEqual({
        ok: true,
        docId: prefix + plant() + '-000001',
        postedAt: new Date(NOW).toISOString(),
        replay: false,
      })
    })
    it('numbers each document, one after the other', async () => {
      const { deps, token } = await signedIn()
      const first = readPosted(await post(deps, token, 'key-1'))
      const second = readPosted(await post(deps, token, 'key-2'))
      expect([first, second].map((answer) => (answer.ok ? answer.docId : null))).toEqual([
        prefix + plant() + '-000001',
        prefix + plant() + '-000002',
      ])
    })
    it('puts the plant of the form in the number', async () => {
      const { deps, token } = await signedIn()
      const answer = readPosted(
        await post(deps, token, 'key-1', valuesFor(spec(id), 3, { plant: '5103' })),
      )
      expect(answer.ok ? answer.docId : null).toBe(prefix + '5103-000001')
    })
    it('answers the same key with the same body with 200 and the same document, and makes no new one', async () => {
      const { deps, token } = await signedIn()
      const first = readPosted(await post(deps, token, 'key-1'))
      const again = readPosted(await post(deps, token, 'key-1'))
      expect(first.ok && first.replay).toBe(false)
      expect(again).toMatchObject({ ok: true, replay: true, docId: first.ok ? first.docId : null })
      const next = readPosted(await post(deps, token, 'key-2'))
      expect(next.ok ? next.docId : null).toBe(prefix + plant() + '-000002')
    })
    withTransId(
      'answers the same key with another body with 409 IDEMPOTENCY_KEY_REUSED',
      async () => {
        const { deps, token } = await signedIn()
        await post(deps, token, 'key-1')
        const other = await post(
          deps,
          token,
          'key-1',
          valuesFor(spec(id), 3, { transId: 'B 1 ZZ' }),
        )
        expect(failure(other)).toEqual({ code: 'IDEMPOTENCY_KEY_REUSED', status: 409 })
      },
    )
    it('answers the same key with other batches with 409 as well', async () => {
      const { deps, token } = await signedIn()
      await post(deps, token, 'key-1', undefined, ['B001', 'B002', 'B003'])
      const other = await post(deps, token, 'key-1', undefined, ['B001', 'B002', 'B004'])
      expect(failure(other)).toEqual({ code: 'IDEMPOTENCY_KEY_REUSED', status: 409 })
    })
    withTransId(
      'names the first batch in a 409 BATCH_CONFLICT when the Trans ID is CONFLICT, and posts nothing',
      async () => {
        const { deps, token } = await signedIn()
        const conflict = await post(
          deps,
          token,
          'key-1',
          valuesFor(spec(id), 3, { transId: 'CONFLICT' }),
        )
        expect(failure(conflict)).toEqual({
          code: 'BATCH_CONFLICT',
          status: 409,
          batches: ['B001'],
        })
        const next = readPosted(await post(deps, token, 'key-2'))
        expect(next.ok ? next.docId : null).toBe(prefix + plant() + '-000001')
      },
    )
    it('does not post a body that has no key: the contract asks for one', async () => {
      const { deps, token } = await signedIn()
      const body = buildPostBody(spec(id), valuesFor(spec(id)), batchesFor(3))
      const result = await callApi(deps, {
        method: 'POST',
        path: spec(id).post.path,
        body,
        accessToken: token,
      })
      expect(failure(result)).toEqual({ code: 'VALIDATION_ERROR', status: 400 })
    })
    it('does not post a body with an empty key', async () => {
      const { deps, token } = await signedIn()
      expect(failure(await post(deps, token, ''))).toEqual({
        code: 'VALIDATION_ERROR',
        status: 400,
      })
    })
    it('does not post a header that lacks a field of the screen, or has one that the screen does not have, or has an empty value', async () => {
      const { deps, token } = await signedIn()
      const body = buildPostBody(spec(id), valuesFor(spec(id)), batchesFor(3))
      const send = (change: (header: Record<string, string>) => void) => {
        const header = { ...body.header }
        change(header)
        return callApi(deps, {
          method: 'POST',
          path: spec(id).post.path,
          body: { ...body, header },
          accessToken: token,
          headers: { 'Idempotency-Key': 'k' },
        })
      }
      expect(failure(await send((header) => delete header.plant))).toEqual({
        code: 'VALIDATION_ERROR',
        status: 400,
      })
      expect(failure(await send((header) => (header.extra = 'x')))).toEqual({
        code: 'VALIDATION_ERROR',
        status: 400,
      })
      expect(failure(await send((header) => (header.plant = '')))).toEqual({
        code: 'VALIDATION_ERROR',
        status: 400,
      })
    })
    it('does not post a loading type that no screen has, or one that is written as text', async () => {
      const { deps, token } = await signedIn()
      const body = buildPostBody(spec(id), valuesFor(spec(id)), batchesFor(3))
      for (const loadingType of [99, '1', null]) {
        const result = await callApi(deps, {
          method: 'POST',
          path: spec(id).post.path,
          body: { ...body, loadingType },
          accessToken: token,
          headers: { 'Idempotency-Key': 'k' },
        })
        expect(failure(result)).toEqual({ code: 'VALIDATION_ERROR', status: 400 })
      }
    })
    it('does not post a body for a screen that does not exist, or with the loading type of another screen', async () => {
      const { deps, token } = await signedIn()
      const body = buildPostBody(spec(id), valuesFor(spec(id)), batchesFor(3))
      for (const change of [
        { screen: 'pulp.nothing' },
        { screen: undefined },
        { loadingType: spec(id).post.loadingType === 9 ? 1 : 9 },
      ]) {
        const result = await callApi(deps, {
          method: 'POST',
          path: spec(id).post.path,
          body: { ...body, ...change },
          accessToken: token,
          headers: { 'Idempotency-Key': 'k' },
        })
        expect(failure(result)).toEqual({ code: 'VALIDATION_ERROR', status: 400 })
      }
    })
    it('does not post for a user who may not open the screen', async () => {
      const { deps, token } = await loggedIn('noloading')
      const answer = await post(deps, token, 'k', valuesFor(spec(id)))
      expect(failure(answer)).toEqual({ code: 'FORBIDDEN', status: 403 })
    })
    it('does not post a batch twice in the list', async () => {
      const { deps, token } = await signedIn()
      expect(failure(await post(deps, token, 'k', undefined, ['B001', 'B001', 'B003']))).toEqual({
        code: 'VALIDATION_ERROR',
        status: 400,
      })
    })
    it('does not post an empty list of batches', async () => {
      const { deps, token } = await signedIn()
      expect(failure(await post(deps, token, 'k', valuesFor(spec(id), 1), []))).toEqual({
        code: 'VALIDATION_ERROR',
        status: 400,
      })
    })
    it('answers a posting that is tried again after a lost answer with the document of the first attempt', async () => {
      const { deps, token } = await signedIn()
      const first = await post(deps, token, 'key-1')
      const retried = await post(deps, token, 'key-1')
      expect(readPosted(retried)).toMatchObject({ ok: true, replay: true })
      expect(first.ok && retried.ok && first.body).toEqual(retried.ok ? retried.body : null)
    })
  },
)

describe('the mock: what depends on the screen', () => {
  it('takes as many batches as the Quantity on a screen that scans, and refuses fewer or more', async () => {
    const { deps, token } = await loggedIn()
    const iwi = spec('pulp.loadingIwi')
    const quantity = (count: number, batches: number) =>
      callPostLoading(
        deps,
        token,
        iwi,
        valuesFor(iwi, count),
        batchesFor(batches),
        'k-' + count + '-' + batches,
      )
    expect((await quantity(3, 3)).ok).toBe(true)
    expect(failure(await quantity(3, 2))).toEqual({ code: 'VALIDATION_ERROR', status: 400 })
    expect(failure(await quantity(3, 4))).toEqual({ code: 'VALIDATION_ERROR', status: 400 })
  })
  it('takes any number of batches, at least one, on the screen that retrieves them', async () => {
    const { deps, token } = await loggedIn()
    const container = spec('pulp.loadingLcrContainer')
    for (const count of [1, 12]) {
      const result = await callPostLoading(
        deps,
        token,
        container,
        valuesFor(container),
        batchesFor(count),
        'k-' + count,
      )
      expect(result.ok).toBe(true)
    }
  })
  it('keeps the leading zeros of the typed numbers, because the body is made of text', async () => {
    const { deps, token } = await loggedIn()
    const container = spec('pulp.loadingLcrContainer')
    const body = buildPostBody(container, valuesFor(container), batchesFor(2))
    expect(body.header.containerId).toBe('00123')
    expect(
      (await callPostLoading(deps, token, container, valuesFor(container), batchesFor(2), 'k')).ok,
    ).toBe(true)
  })
})

describe('the mock with the auth controller, as the loading screen will use it', () => {
  function app() {
    const { deps } = world()
    const store = createSessionStore(createMemoryAdapter(), () => NOW)
    const presenter = { open: jest.fn(), close: jest.fn() }
    const controller = createAuthController({ store, deps, presenter, now: () => NOW })
    return { deps, controller, presenter }
  }
  const iwi = spec('pulp.loadingIwi')
  const values = valuesFor(iwi)
  it('posts with the stored token, and gives the document', async () => {
    const { deps, controller } = app()
    await controller.signIn({ userName: 'operator', password: 'x' })
    const outcome = await controller.runWrite((token) =>
      callPostLoading(deps, token, iwi, values, batchesFor(3), 'key-1'),
    )
    expect(outcome.kind).toBe('done')
    const answer = outcome.kind === 'done' ? readPosted(outcome.result) : null
    expect(answer).toMatchObject({ ok: true, docId: 'IWI5100-000001' })
  })
  it('brings the batches of a conflict to the screen, which is what it needs to take them off the list', async () => {
    const { deps, controller } = app()
    await controller.signIn({ userName: 'operator', password: 'x' })
    const conflict = { ...values, transId: 'CONFLICT' }
    const outcome = await controller.runWrite((token) =>
      callPostLoading(deps, token, iwi, conflict, batchesFor(3), 'key-1'),
    )
    expect(outcome.kind === 'done' ? failure(outcome.result) : null).toEqual({
      code: 'BATCH_CONFLICT',
      status: 409,
      batches: ['B001'],
    })
  })
  it('reports a 403 once, as it is, with no sign-in opened and no replay', async () => {
    const { deps, controller, presenter } = app()
    await controller.signIn({ userName: 'noloading', password: 'x' })
    let calls = 0
    const outcome = await controller.runWrite((token) => {
      calls += 1
      return callPostLoading(deps, token, iwi, values, batchesFor(3), 'key-1')
    })
    expect(outcome.kind === 'done' ? failure(outcome.result) : null).toEqual({
      code: 'FORBIDDEN',
      status: 403,
    })
    expect(calls).toBe(1)
    expect(presenter.open).not.toHaveBeenCalled()
  })
  it('opens the sign-in when nobody is signed in, and does not call the mock before the user has signed in', async () => {
    const { deps, controller, presenter } = app()
    const running = controller.runWrite((token) => callSpecialGrades(deps, token))
    await new Promise<void>((resolve) => setTimeout(resolve, 0))
    expect(presenter.open).toHaveBeenCalledTimes(1)
    await controller.signIn({ userName: 'operator', password: 'x' })
    const outcome = await running
    expect(outcome.kind === 'done' && outcome.result.ok).toBe(true)
  })
})
