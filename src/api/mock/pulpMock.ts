// The answers of the mock API to the Pulp calls: the special grades, the five checks, the list of an IWI and the posting. Every body is built from the
// contract examples (api/components/examples), so the mock cannot drift from the contract. The data is made up, and is described in src/api/README.md.
// It does what the backend has to do: the token says who is asking, only the warehouse of that user may be asked about, only a user with Loading true
// may use these calls, only a user who may open a screen may post it, a posting is made once for each Idempotency-Key, and a posting is checked against the screen that it is for.
import errorExamples from '../../../api/components/examples/errors.json'
import specialGradesExamples from '../../../api/components/examples/master.special-grades.json'
import iwiBatchesExamples from '../../../api/components/examples/pulp.iwi-batches.json'
import loadingsExamples from '../../../api/components/examples/pulp.loadings.json'
import { SCREENS } from '../../modules/registry'
import { holds } from '../../spec/engine'
import type { ScreenSpec } from '../../spec/types'
import { userProfileOf } from '../../spec/userProfile'
import type { MockReply } from './mockReplies'

export type MockUser = {
  readonly whCode: string
  readonly loading: boolean
  readonly contingencyActive: boolean
}

export type PulpRequest = {
  method: string
  path: string
  headers: Readonly<Record<string, string>>
  body: string | undefined
}

// The made-up data. A material, an IWI and a batch that are not here are not valid.
export const MOCK_MATERIALS: readonly string[] = ['1000234', '1000235', '1000500']
export const MOCK_IWIS: readonly string[] = ['17', '18']
// The material that the IWIs of the mock hold.
export const MOCK_IWI_MATERIAL = '1000234'
export const MOCK_BATCH_FIRST = 1
export const MOCK_BATCH_LAST = 200
// A value that makes the mock behave like a network failure, and like a slow server, so that a screen can be tried against them.
export const MOCK_NETWORK_DOWN = 'NETDOWN'
export const MOCK_SLOW = 'SLOW'

export const PULP_PATHS = {
  grades: '/api/mobile/master/special-grades',
  material: '/api/mobile/pulp/validate-material',
  batch: '/api/mobile/pulp/validate-batch',
  iwi: '/api/mobile/pulp/validate-iwi',
  materialInIwi: '/api/mobile/pulp/validate-material-in-iwi',
  iwiBatches: '/api/mobile/pulp/iwi-batches',
  loadings: '/api/mobile/pulp/loadings',
} as const

type UnknownRecord = Record<string, unknown>
const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const isText = (value: unknown): value is string => typeof value === 'string' && value !== ''

// The value of a contract example, or an error that says which example is missing.
function exampleValue(examples: unknown, name: string): UnknownRecord {
  const found = isRecord(examples) ? examples[name] : undefined
  const value = isRecord(found) ? found.value : undefined
  if (!isRecord(value)) {
    throw new Error(
      'The API contract has no example "' + name + '". Update src/api/mock/pulpMock.ts.',
    )
  }
  return value
}

const reply = (status: number, value: unknown): MockReply => ({
  status,
  body: JSON.stringify(value),
  delayMs: 0,
})
const problem = (name: string): MockReply => {
  const value = exampleValue(errorExamples, name)
  return reply(typeof value.status === 'number' ? value.status : 500, value)
}

// The checks: the keys that the body has (and no others, as the contract says), the key of the value that is checked, and what makes it valid.
// A batch of the mock is B001 to B200.
function batchNumber(body: Record<string, string>): number | null {
  const found = /^B(\d{3})$/.exec(body.batch ?? '')
  const number = found === null ? 0 : Number(found[1])
  return number >= MOCK_BATCH_FIRST && number <= MOCK_BATCH_LAST ? number : null
}

// Why a batch that exists is still refused, for a form with a production line and an age. In the made-up data batch Bnnn is nnn days old and
// was made on line ((nnn - 1) % 4) + 1.
function batchReason(body: Record<string, string>): string | undefined {
  const number = batchNumber(body)
  if (number === null) return undefined
  const line = body.prodLine
  if (line !== undefined && line !== 'ALL' && line !== String(((number - 1) % 4) + 1))
    return 'PRODUCTION_LINE'
  const aging = body.prodAging
  if (
    aging !== undefined &&
    (number > Number(aging) || number < Number(aging) - Number(body.agingGap))
  )
    return 'AGING'
  return undefined
}

const CHECKS = {
  [PULP_PATHS.material]: {
    keys: ['whCode', 'plant', 'material'],
    own: 'material',
    valid: (body: Record<string, string>) => MOCK_MATERIALS.includes(body.material ?? ''),
  },
  [PULP_PATHS.batch]: {
    keys: ['whCode', 'plant', 'batch'],
    // Each form sends the ones that it has.
    optional: [
      'sloc',
      'material',
      'specialGrade',
      'sourceStorage',
      'prodLine',
      'prodAging',
      'agingGap',
    ],
    own: 'batch',
    valid: (body: Record<string, string>) =>
      batchNumber(body) !== null && batchReason(body) === undefined,
    reason: batchReason,
  },
  [PULP_PATHS.iwi]: {
    keys: ['whCode', 'plant', 'sloc', 'sourceStorage', 'iwiNo'],
    own: 'iwiNo',
    valid: (body: Record<string, string>) => MOCK_IWIS.includes(body.iwiNo ?? ''),
  },
  [PULP_PATHS.materialInIwi]: {
    keys: ['whCode', 'plant', 'sloc', 'sourceStorage', 'iwiNo', 'material'],
    own: 'material',
    valid: (body: Record<string, string>) =>
      MOCK_IWIS.includes(body.iwiNo ?? '') && body.material === MOCK_IWI_MATERIAL,
  },
} as const

const IWI_BATCHES_KEYS = ['whCode', 'plant', 'sloc', 'sourceStorage', 'iwiNo', 'material']

// The body as an object of text values with these keys, and none but the optional ones besides, or null.
function readTextBody(
  text: string | undefined,
  keys: readonly string[],
  optional: readonly string[] = [],
): Record<string, string> | null {
  if (text === undefined) return null
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return null
  }
  if (!isRecord(parsed)) return null
  const found = Object.keys(parsed)
  const known = [...keys, ...optional]
  if (!keys.every((key) => found.includes(key)) || !found.every((key) => known.includes(key)))
    return null
  const body: Record<string, string> = {}
  for (const key of found) {
    const value = parsed[key]
    if (!isText(value)) return null
    body[key] = value
  }
  return body
}

function headerOf(headers: Readonly<Record<string, string>>, name: string): string | undefined {
  const wanted = name.toLowerCase()
  const key = Object.keys(headers).find((candidate) => candidate.toLowerCase() === wanted)
  return key === undefined ? undefined : headers[key]
}

type Posting = {
  spec: ScreenSpec
  header: Record<string, string>
  batches: string[]
}

// A posting is valid when it is for a screen that exists, has exactly the fields of that screen, and has batches: one for each unit of the Quantity, each
// once, on the screens that scan, and at least one on the screen that retrieves them.
function readPosting(text: string | undefined): Posting | null {
  if (text === undefined) return null
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return null
  }
  if (!isRecord(parsed) || !isRecord(parsed.header) || !Array.isArray(parsed.batches)) return null
  const spec = SCREENS.find((screen) => screen.id === parsed.screen)
  if (spec === undefined || spec.post.loadingType !== parsed.loadingType) return null
  const ids = spec.fields.map((field) => field.id)
  const found = Object.keys(parsed.header)
  if (found.length !== ids.length || !ids.every((id) => found.includes(id))) return null
  const header: Record<string, string> = {}
  for (const id of ids) {
    const value = parsed.header[id]
    if (!isText(value)) return null
    header[id] = value
  }
  const clash = spec.fields.some(
    (field) =>
      field.kind === 'select' &&
      field.differsFrom !== undefined &&
      header[field.id] === header[field.differsFrom],
  )
  if (clash) return null
  const batches = parsed.batches
  if (!batches.every(isText) || new Set(batches).size !== batches.length) return null
  if (spec.scanList.mode === 'scan' && spec.scanList.target !== undefined) {
    if (batches.length !== Number(header[spec.scanList.target])) return null
  } else if (batches.length === 0) {
    return null
  }
  return { spec, header, batches }
}

const pad = (value: number): string => String(value).padStart(6, '0')

export type PulpMock = {
  // The answer to a call, 'network-down' for a call that fails like a lost connection, or null when the path is not a Pulp path.
  answer(request: PulpRequest, user: MockUser | null): MockReply | 'network-down' | null
}

export function createPulpMock(options: { now: () => number; slowMs: number }): PulpMock {
  let issued = 0
  // The answer that was given for each key, with the body that it was given for. The same key with the same body is answered again, and posts nothing.
  const posted = new Map<string, { fingerprint: string; answer: unknown }>()

  function check(
    request: PulpRequest,
    path: keyof typeof CHECKS,
    user: MockUser,
  ): MockReply | 'network-down' {
    const rule = CHECKS[path]
    const body = readTextBody(request.body, rule.keys, 'optional' in rule ? rule.optional : [])
    if (body === null) return problem('validationError')
    if (body.whCode !== user.whCode) return problem('forbidden')
    const own = body[rule.own]
    if (own === MOCK_NETWORK_DOWN) return 'network-down'
    const slow = own === MOCK_SLOW
    const valid = slow || rule.valid(body)
    const reason = !valid && 'reason' in rule ? rule.reason(body) : undefined
    return { ...reply(200, { valid, reason }), delayMs: slow ? options.slowMs : 0 }
  }

  function iwiBatches(request: PulpRequest, user: MockUser): MockReply {
    const body = readTextBody(request.body, IWI_BATCHES_KEYS)
    if (body === null) return problem('validationError')
    if (body.whCode !== user.whCode) return problem('forbidden')
    const found = MOCK_IWIS.includes(body.iwiNo ?? '') && body.material === MOCK_IWI_MATERIAL
    if (!found) return reply(200, exampleValue(iwiBatchesExamples, 'noBatches'))
    if (body.iwiNo === '17') return reply(200, exampleValue(iwiBatchesExamples, 'threeBatches'))
    const twelve = Array.from({ length: 12 }, (_value, at) => ({
      batch: 'B' + String(101 + at),
      quantity: 500,
    }))
    return reply(200, { batches: twelve })
  }

  function post(request: PulpRequest, user: MockUser): MockReply {
    if (!user.contingencyActive) return problem('contingencyInactive')
    const posting = readPosting(request.body)
    const key = headerOf(request.headers, 'Idempotency-Key')
    if (posting === null || key === undefined || key === '') return problem('validationError')
    const profile = userProfileOf({ ...user, whLoc: '' })
    if (posting.header.whCode !== user.whCode || !holds(posting.spec.visibleWhen, profile))
      return problem('forbidden')
    const fingerprint = user.whCode + ' ' + (request.body ?? '')
    const before = posted.get(key)
    if (before !== undefined) {
      if (before.fingerprint !== fingerprint) {
        return reply(409, exampleValue(loadingsExamples, 'idempotencyKeyReused'))
      }
      return reply(200, before.answer)
    }
    if (posting.header.transId === 'CONFLICT') {
      const conflict = exampleValue(loadingsExamples, 'batchConflict')
      const named = posting.batches.slice(0, 1)
      const detail =
        String(named.length) +
        ' of ' +
        String(posting.batches.length) +
        ' batches can no longer be loaded.'
      return reply(409, { ...conflict, detail, batches: named })
    }
    issued += 1
    const template = exampleValue(loadingsExamples, 'posted')
    const answer = {
      ...template,
      docId: posting.spec.post.docPrefix + (posting.header.plant ?? '') + '-' + pad(issued),
      postedAt: new Date(options.now()).toISOString(),
    }
    posted.set(key, { fingerprint, answer })
    return reply(201, answer)
  }

  return {
    answer(request, user) {
      const path = request.path
      const known = Object.values<string>(PULP_PATHS).includes(path)
      if (!known) return null
      const wanted = path === PULP_PATHS.grades ? 'GET' : 'POST'
      if (request.method !== wanted) return reply(405, { title: 'Method not allowed', status: 405 })
      if (user === null) return problem('tokenInvalid')
      if (path === PULP_PATHS.grades)
        return reply(200, exampleValue(specialGradesExamples, 'success'))
      if (!user.loading) return problem('forbidden')
      if (path === PULP_PATHS.iwiBatches) return iwiBatches(request, user)
      if (path === PULP_PATHS.loadings) return post(request, user)
      return check(request, path as keyof typeof CHECKS, user)
    },
  }
}
