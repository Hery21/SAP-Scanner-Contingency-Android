import errorExamples from '../../api/components/examples/errors.json'
import loadingsExamples from '../../api/components/examples/pulp.loadings.json'
import { MAX_ATTEMPTS } from '../api/retryPolicy'
import type { FetchLike, FetchResponse } from '../api/sendOnce'
import { makeDeps, type Step } from '../api/testSupport'
import { SCREENS } from '../modules/registry'
import { buildPostBody } from '../spec/engine'
import type { Lookup, ScreenSpec, Values } from '../spec/types'
import {
  CHECK_PATHS,
  CHECK_TIMEOUT_MS,
  SPECIAL_GRADES_PATH,
  buildCheckBody,
  callCheck,
  callPostLoading,
  callSpecialGrades,
} from './pulpClient'

const TOKEN = 'token-123'

// A fetch that answers after a while, and gives up when the client aborts the attempt, as a real fetch does.
function answerAfter(ms: number, answer: () => Promise<FetchResponse>): FetchLike {
  return (_url, init) =>
    new Promise<FetchResponse>((resolve, reject) => {
      const timer = setTimeout(() => resolve(answer()), ms)
      init.signal.addEventListener('abort', () => {
        clearTimeout(timer)
        reject(new Error('aborted'))
      })
    })
}
const KEY = '3f2b8a54-0c1d-4e6f-9a7b-1c2d3e4f5a6b'
const VALUES: Values = {
  whCode: 'A01',
  whLoc: 'L01',
  plant: '5100',
  sloc: '1201',
  material: '1000234',
  specialGrade: 'SG1',
  sourceStorage: 'MKW',
  iwiNo: '17',
  transId: 'B 9123 XY',
  quantity: '3',
  destStorage: 'PFW',
  printer: 'KC19',
}
const iwi = SCREENS.find((screen) => screen.post.loadingType === 1) as ScreenSpec
const BATCHES = ['B001', 'B002', 'B003']
const MATERIAL: Lookup = {
  check: 'material',
  params: ['whCode', 'plant'],
  notFound: { en: 'x', id: 'x' },
}
const conflict = (errorExamples as unknown as Record<string, { value: object }>).validationError
const loadings = loadingsExamples as unknown as Record<string, { value: Record<string, unknown> }>

// Every lookup that a spec has, with the id of the value that it checks: the field, the scan input, or nothing for a list.
type Use = { lookup: Lookup; own: string | null; where: string }
function allLookups(): Use[] {
  return SCREENS.flatMap((screen) => {
    const found: Use[] = screen.fields.flatMap((field) =>
      field.lookup === undefined
        ? []
        : [{ lookup: field.lookup, own: field.id, where: screen.id + ' ' + field.id }],
    )
    if (screen.scanList.mode === 'scan') {
      const input = screen.scanList.input
      found.push({ lookup: input.lookup, own: input.id, where: screen.id + ' ' + input.id })
    } else {
      found.push({ lookup: screen.scanList.load, own: null, where: screen.id + ' load' })
    }
    return found
  })
}

describe('buildCheckBody', () => {
  it('has the values of the fields that the check depends on, and the value that is checked', () => {
    expect(buildCheckBody(MATERIAL, 'material', VALUES)).toEqual({
      whCode: 'A01',
      plant: '5100',
      material: '1000234',
    })
  })
  it('has no other field of the form: the server is told what it needs and nothing else', () => {
    expect(Object.keys(buildCheckBody(MATERIAL, 'material', VALUES))).toEqual([
      'whCode',
      'plant',
      'material',
    ])
  })
  it('has no value of its own for a list, which only has the fields that it depends on', () => {
    expect(Object.keys(buildCheckBody(MATERIAL, null, VALUES))).toEqual(['whCode', 'plant'])
  })
  it('takes the spaces at the ends of a value away, as the signature of a check does', () => {
    expect(
      buildCheckBody(MATERIAL, 'material', { ...VALUES, material: ' 1000234 ', plant: ' 5100' }),
    ).toEqual({
      whCode: 'A01',
      plant: '5100',
      material: '1000234',
    })
  })
  it('keeps the leading zeros of a value, which is text', () => {
    expect(
      buildCheckBody(MATERIAL, 'material', { ...VALUES, material: '0001000234' }).material,
    ).toBe('0001000234')
  })
  it('sends empty text for a value that is not there, and does not leave the key out', () => {
    expect(buildCheckBody(MATERIAL, 'material', { whCode: 'A01' })).toEqual({
      whCode: 'A01',
      plant: '',
      material: '',
    })
  })
  it('is the same for every lookup of every screen: the params, then the value of its own', () => {
    const lookups = allLookups()
    // IWI: material and batch. Breakbulk: material and batch. Container: IWI No., material, and the list of batches.
    expect(lookups).toHaveLength(7)
    for (const { lookup, own, where } of lookups) {
      const body = buildCheckBody(lookup, own, VALUES)
      expect({ where, keys: Object.keys(body) }).toEqual({
        where,
        keys: own === null ? [...lookup.params] : [...lookup.params, own],
      })
    }
  })
})

describe('the paths', () => {
  it('has a path for every check, all under the Pulp tag', () => {
    expect(Object.keys(CHECK_PATHS).sort()).toEqual([
      'batch',
      'batchesByIwi',
      'iwi',
      'material',
      'materialInIwi',
    ])
    for (const path of Object.values(CHECK_PATHS))
      expect(path).toMatch(/^\/api\/v1\/pulp\/[a-z-]+$/)
  })
  it('has a different path for each check', () => {
    expect(new Set(Object.values(CHECK_PATHS)).size).toBe(Object.keys(CHECK_PATHS).length)
  })
  it('has the path of the special grades under the Master tag', () => {
    expect(SPECIAL_GRADES_PATH).toBe('/api/v1/master/special-grades')
  })
})

describe('callCheck', () => {
  it('posts the body of the check to the path of the check, with the token', async () => {
    const { deps, calls } = makeDeps([{ status: 200, body: { valid: true } }])
    const result = await callCheck(deps, TOKEN, MATERIAL, 'material', VALUES)
    expect(result).toEqual({ ok: true, status: 200, body: { valid: true } })
    expect(calls).toHaveLength(1)
    expect(calls[0]?.method).toBe('POST')
    expect(calls[0]?.url.endsWith(CHECK_PATHS.material)).toBe(true)
    expect(JSON.parse(calls[0]?.body ?? '{}')).toEqual({
      whCode: 'A01',
      plant: '5100',
      material: '1000234',
    })
    expect(calls[0]?.headers.Authorization).toBe('Bearer ' + TOKEN)
  })
  it('posts to the path of the check that the lookup names, for each check', async () => {
    for (const check of Object.keys(CHECK_PATHS) as (keyof typeof CHECK_PATHS)[]) {
      const { deps, calls } = makeDeps([{ status: 200, body: { valid: true } }])
      await callCheck(deps, TOKEN, { ...MATERIAL, check }, null, VALUES)
      expect(calls[0]?.url.endsWith(CHECK_PATHS[check])).toBe(true)
    }
  })
  it('asks once: a failed connection is reported at once, with no wait and no second call', async () => {
    const { deps, calls, sleeps } = makeDeps(['network'])
    const result = await callCheck(deps, TOKEN, MATERIAL, 'material', VALUES)
    expect(result).toEqual({ ok: false, error: { code: 'NETWORK_ERROR', status: null } })
    expect(calls).toHaveLength(1)
    expect(sleeps).toEqual([])
  })
  it('asks once for a server error as well', async () => {
    const { deps, calls } = makeDeps([{ status: 503, raw: '' }])
    await callCheck(deps, TOKEN, MATERIAL, 'material', VALUES)
    expect(calls).toHaveLength(1)
  })
  it('has a timeout that is shorter than the one of the client, because a person waits at a scanner', () => {
    expect(CHECK_TIMEOUT_MS).toBe(8000)
    expect(CHECK_TIMEOUT_MS).toBeLessThan(15000)
  })
  it('waits for the timeout of the check and not for the timeout of the client: a slow answer is still an answer', async () => {
    const { deps } = makeDeps([{ status: 200, body: { valid: true } }], { timeoutMs: 15 })
    const answer = () =>
      Promise.resolve({ status: 200, text: () => Promise.resolve('{"valid":true}') })
    const slow = { ...deps, fetchImpl: answerAfter(80, answer) }
    expect((await callCheck(slow, TOKEN, MATERIAL, 'material', VALUES)).ok).toBe(true)
  })
  it('reports a 401 once, so that the sign-in can open and the check can be asked again', async () => {
    const { deps, calls } = makeDeps([
      { status: 401, body: { title: 'x', status: 401, code: 'TOKEN_EXPIRED' } },
    ])
    const result = await callCheck(deps, TOKEN, MATERIAL, 'material', VALUES)
    expect(result).toEqual({ ok: false, error: { code: 'TOKEN_EXPIRED', status: 401 } })
    expect(calls).toHaveLength(1)
  })
})

describe('callSpecialGrades', () => {
  it('gets the list from the path, with the token and no body', async () => {
    const { deps, calls } = makeDeps([{ status: 200, body: { items: [] } }])
    await callSpecialGrades(deps, TOKEN)
    expect(calls[0]?.method).toBe('GET')
    expect(calls[0]?.url.endsWith(SPECIAL_GRADES_PATH)).toBe(true)
    expect(calls[0]?.body).toBeUndefined()
    expect(calls[0]?.headers.Authorization).toBe('Bearer ' + TOKEN)
  })
  it('is tried again like any read, because reading it twice does no harm', async () => {
    const { deps, calls } = makeDeps(['network'])
    await callSpecialGrades(deps, TOKEN)
    expect(calls).toHaveLength(MAX_ATTEMPTS)
  })
})

describe('callPostLoading: what is sent', () => {
  const post = (steps: Step[], batches: readonly string[] = BATCHES) => {
    const world = makeDeps(steps)
    return { ...world, run: () => callPostLoading(world.deps, TOKEN, iwi, VALUES, batches, KEY) }
  }
  it('posts the body of the screen to the path of the screen, with the token and the key', async () => {
    const { run, calls } = post([{ status: 201, body: loadings.posted?.value }])
    await run()
    expect(calls).toHaveLength(1)
    expect(calls[0]?.method).toBe('POST')
    expect(calls[0]?.url.endsWith(iwi.post.path)).toBe(true)
    expect(JSON.parse(calls[0]?.body ?? '{}')).toEqual(buildPostBody(iwi, VALUES, BATCHES))
    expect(calls[0]?.headers.Authorization).toBe('Bearer ' + TOKEN)
    expect(calls[0]?.headers['Idempotency-Key']).toBe(KEY)
    expect(calls[0]?.headers['Content-Type']).toBe('application/json')
  })
  it('sends the loading type, the fields of the form and the batches, and the barcode that was typed last is not one of them', async () => {
    const { run, calls } = post([{ status: 201, body: loadings.posted?.value }])
    await run()
    const sent = JSON.parse(calls[0]?.body ?? '{}') as {
      loadingType: number
      header: object
      batches: string[]
    }
    expect(sent.loadingType).toBe(1)
    expect(Object.keys(sent.header)).toEqual(iwi.fields.map((field) => field.id))
    expect(sent.batches).toEqual(BATCHES)
  })
  it('posts to the path that the screen names, and not to a path of its own', async () => {
    const elsewhere: ScreenSpec = {
      ...iwi,
      post: { ...iwi.post, path: '/api/v1/pulp/somewhere-else' },
    }
    const world = makeDeps([{ status: 201, body: loadings.posted?.value }])
    await callPostLoading(world.deps, TOKEN, elsewhere, VALUES, BATCHES, KEY)
    expect(world.calls[0]?.url.endsWith('/api/v1/pulp/somewhere-else')).toBe(true)
  })
  it('works for every screen of the registry', async () => {
    for (const spec of SCREENS) {
      const world = makeDeps([{ status: 201, body: loadings.posted?.value }])
      await callPostLoading(world.deps, TOKEN, spec, VALUES, ['B1'], KEY)
      expect(world.calls[0]?.url.endsWith(spec.post.path)).toBe(true)
      expect(
        (JSON.parse(world.calls[0]?.body ?? '{}') as { loadingType: number }).loadingType,
      ).toBe(spec.post.loadingType)
    }
  })
})

describe('callPostLoading: what comes back', () => {
  const run = (steps: Step[]) => {
    const world = makeDeps(steps)
    return { ...world, result: callPostLoading(world.deps, TOKEN, iwi, VALUES, BATCHES, KEY) }
  }
  it('gives the document on a 201', async () => {
    const { result } = run([{ status: 201, body: loadings.posted?.value }])
    expect(await result).toEqual({ ok: true, status: 201, body: loadings.posted?.value })
  })
  it('gives the stored document on a 200: the same key was posted before', async () => {
    const { result } = run([{ status: 200, body: loadings.posted?.value }])
    expect(await result).toEqual({ ok: true, status: 200, body: loadings.posted?.value })
  })
  it('names the batches of a BATCH_CONFLICT, and nothing else of the answer', async () => {
    const { result, calls } = run([{ status: 409, body: loadings.batchConflict?.value }])
    expect(await result).toEqual({
      ok: false,
      error: { code: 'BATCH_CONFLICT', status: 409, batches: ['B002'] },
    })
    expect(calls).toHaveLength(1)
  })
  it('does not keep the text of the server in a conflict', async () => {
    const body = {
      ...loadings.batchConflict?.value,
      title: 'Secret title',
      detail: 'Secret detail',
    }
    const { result } = run([{ status: 409, body }])
    expect(JSON.stringify(await result)).not.toContain('Secret')
  })
  it('says BATCH_CONFLICT with no batches when the answer names none, or names something that is not a batch', async () => {
    for (const batches of [undefined, [], [''], [1], 'B002', null]) {
      const body = { ...loadings.batchConflict?.value, batches }
      const { result } = run([{ status: 409, body }])
      const answer = await result
      expect(answer).toEqual({ ok: false, error: { code: 'BATCH_CONFLICT', status: 409 } })
    }
  })
  it('reports IDEMPOTENCY_KEY_REUSED, without batches', async () => {
    const { result, calls } = run([{ status: 409, body: loadings.idempotencyKeyReused?.value }])
    expect(await result).toEqual({
      ok: false,
      error: { code: 'IDEMPOTENCY_KEY_REUSED', status: 409 },
    })
    expect(calls).toHaveLength(1)
  })
  it('does not copy batches from an answer that is not a conflict', async () => {
    const body = { ...conflict?.value, batches: ['B001'] }
    const { result } = run([{ status: 400, body }])
    expect(await result).toEqual({ ok: false, error: { code: 'VALIDATION_ERROR', status: 400 } })
  })
  it.each([401, 403])('calls once for a %i, and reports it', async (status) => {
    const body = { title: 'x', status, code: status === 401 ? 'TOKEN_EXPIRED' : 'FORBIDDEN' }
    const { result, calls, sleeps } = run([{ status, body }])
    expect((await result).ok).toBe(false)
    expect(calls).toHaveLength(1)
    expect(sleeps).toEqual([])
  })
  it('reports an answer that it does not understand as UNEXPECTED_RESPONSE, with the status', async () => {
    const { result } = run([{ status: 409, body: { code: 'SOMETHING_NEW' } }])
    expect(await result).toEqual({ ok: false, error: { code: 'UNEXPECTED_RESPONSE', status: 409 } })
    const page = run([{ status: 502, raw: '<html>Bad Gateway</html>' }])
    expect(await page.result).toEqual({
      ok: false,
      error: { code: 'UNEXPECTED_RESPONSE', status: 502 },
    })
  })
  it('reports a failed address without a call', async () => {
    const world = makeDeps([{ status: 201 }], {
      readBaseUrl: () => ({ ok: false, problem: 'MISSING' }),
    })
    const result = await callPostLoading(world.deps, TOKEN, iwi, VALUES, BATCHES, KEY)
    expect(result).toEqual({ ok: false, error: { code: 'API_NOT_CONFIGURED', status: null } })
    expect(world.calls).toHaveLength(0)
  })
})

describe('callPostLoading: a posting that is tried again is the same posting', () => {
  it('tries a server error again, and every attempt has the same key and the same body', async () => {
    const world = makeDeps([
      { status: 500, body: { title: 'x', status: 500, code: 'INTERNAL_ERROR' } },
    ])
    const result = await callPostLoading(world.deps, TOKEN, iwi, VALUES, BATCHES, KEY)
    expect(result).toEqual({ ok: false, error: { code: 'INTERNAL_ERROR', status: 500 } })
    expect(world.calls).toHaveLength(MAX_ATTEMPTS)
    for (const call of world.calls) {
      expect(call.headers['Idempotency-Key']).toBe(KEY)
      expect(call.body).toBe(world.calls[0]?.body)
    }
  })
  it('tries a failed connection again, and gives the document when an attempt gets through', async () => {
    const world = makeDeps(['network', 'network', { status: 201, body: loadings.posted?.value }])
    const result = await callPostLoading(world.deps, TOKEN, iwi, VALUES, BATCHES, KEY)
    expect(result.ok).toBe(true)
    expect(world.calls).toHaveLength(3)
    expect(new Set(world.calls.map((call) => call.headers['Idempotency-Key'])).size).toBe(1)
  })
  it('does not try a 409 again: the answer is final', async () => {
    const world = makeDeps([{ status: 409, body: loadings.batchConflict?.value }])
    await callPostLoading(world.deps, TOKEN, iwi, VALUES, BATCHES, KEY)
    expect(world.calls).toHaveLength(1)
  })
})
