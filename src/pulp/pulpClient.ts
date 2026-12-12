// The calls of the Pulp loading screens: the checks at a scan, the list of an IWI, the special grades, and the posting. The contract is
// api/openapi.yaml, and the screens are the specs of src/modules. Every function here returns an ApiResult, so that the auth controller can run it
// (runWrite: it makes the call with the stored token, opens the log-in when the token is refused, and replays the call once). A read* function turns an
// ApiResult into the answer that a screen needs, and it never throws. The server's own text is never kept.
import type { ApiFailure } from '../api/apiErrors'
import {
  failureOf,
  callApi,
  performCall,
  readProblemCode,
  type ApiClientDeps,
  type ApiResult,
} from '../api/callApi'
import { buildPostBody } from '../spec/engine'
import type { CheckId, Lookup, Option, ScreenSpec, Values } from '../spec/types'

// Keep these equal to the paths of the contract. pulpContract.test.ts checks that they are there.
export const CHECK_PATHS: Readonly<Record<CheckId, string>> = {
  material: '/api/mobile/pulp/validate-material',
  materialInIwi: '/api/mobile/pulp/validate-material-in-iwi',
  iwi: '/api/mobile/pulp/validate-iwi',
  batch: '/api/mobile/pulp/validate-batch',
  batchesByIwi: '/api/mobile/pulp/iwi-batches',
}
export const SPECIAL_GRADES_PATH = '/api/mobile/master/special-grades'

// A check at a scan has a short timeout and is made once: a person is waiting at a scanner, and three attempts of 15 seconds would be a minute. If it
// fails the operator scans again.
export const CHECK_TIMEOUT_MS = 8000

type UnknownRecord = Record<string, unknown>
const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.length > 0
const unexpected = (status: number): ApiFailure => ({ code: 'UNEXPECTED_RESPONSE', status })

// The body of a check: the values of the fields that the check depends on (the params of the lookup), and the value that is being checked (ownId), all as
// text and without the spaces at the ends. A lookup that only lists (the batches of an IWI) has no value of its own: ownId is null.
export function buildCheckBody(
  lookup: Lookup,
  ownId: string | null,
  values: Values,
): Record<string, string> {
  const ids = ownId === null ? lookup.params : [...lookup.params, ownId]
  const body: Record<string, string> = {}
  for (const id of ids) body[id] = (values[id] ?? '').trim()
  return body
}

export function callCheck(
  deps: ApiClientDeps,
  accessToken: string,
  lookup: Lookup,
  ownId: string | null,
  values: Values,
): Promise<ApiResult> {
  return callApi(deps, {
    method: 'POST',
    path: CHECK_PATHS[lookup.check],
    body: buildCheckBody(lookup, ownId, values),
    accessToken,
    timeoutMs: CHECK_TIMEOUT_MS,
    maxAttempts: 1,
  })
}

// valid and invalid are both ANSWERS (the status was 200). failed is a failure: the operator is told, and scans again.
export type CheckAnswer =
  { kind: 'valid' } | { kind: 'invalid'; reason?: string } | { kind: 'failed'; error: ApiFailure }

export function readCheck(result: ApiResult): CheckAnswer {
  if (!result.ok) return { kind: 'failed', error: result.error }
  if (isRecord(result.body) && typeof result.body.valid === 'boolean') {
    if (result.body.valid) return { kind: 'valid' }
    const reason = result.body.reason
    return isNonEmptyString(reason) ? { kind: 'invalid', reason } : { kind: 'invalid' }
  }
  return { kind: 'failed', error: unexpected(result.status) }
}

export function callSpecialGrades(deps: ApiClientDeps, accessToken: string): Promise<ApiResult> {
  return callApi(deps, { method: 'GET', path: SPECIAL_GRADES_PATH, accessToken })
}

export type SpecialGradesAnswer =
  { ok: true; options: readonly Option[] } | { ok: false; error: ApiFailure }

// The choices of the dropdown. The server gives one label, and the app shows it in both languages.
export function readSpecialGrades(result: ApiResult): SpecialGradesAnswer {
  if (!result.ok) return result
  const items = isRecord(result.body) ? result.body.items : undefined
  if (!Array.isArray(items)) return { ok: false, error: unexpected(result.status) }
  const options: Option[] = []
  for (const item of items) {
    if (!isRecord(item) || !isNonEmptyString(item.value) || typeof item.label !== 'string') {
      return { ok: false, error: unexpected(result.status) }
    }
    const label = item.label === '' ? item.value : item.label
    options.push({ value: item.value, label: { en: label, id: label } })
  }
  return { ok: true, options }
}

export type IwiBatch = { readonly batch: string; readonly quantity?: number }
export type IwiBatchesAnswer =
  { ok: true; batches: readonly IwiBatch[] } | { ok: false; error: ApiFailure }

// The batches that the server gave for an IWI (Loading LCR Container). An empty list is an answer, not a failure.
export function readIwiBatches(result: ApiResult): IwiBatchesAnswer {
  if (!result.ok) return result
  const list = isRecord(result.body) ? result.body.batches : undefined
  if (!Array.isArray(list)) return { ok: false, error: unexpected(result.status) }
  const batches: IwiBatch[] = []
  for (const item of list) {
    if (!isRecord(item) || !isNonEmptyString(item.batch)) {
      return { ok: false, error: unexpected(result.status) }
    }
    if (item.quantity === undefined) {
      batches.push({ batch: item.batch })
    } else if (typeof item.quantity === 'number' && Number.isFinite(item.quantity)) {
      batches.push({ batch: item.batch, quantity: item.quantity })
    } else {
      return { ok: false, error: unexpected(result.status) }
    }
  }
  return { ok: true, batches }
}

// The batches that a BATCH_CONFLICT names, or nothing when the answer does not name any.
function readConflictBatches(body: unknown): readonly string[] | null {
  const list = isRecord(body) ? body.batches : undefined
  if (!Array.isArray(list) || list.length === 0) return null
  return list.every(isNonEmptyString) ? [...list] : null
}

// Posts a loading. This goes through performCall and not callApi, because a BATCH_CONFLICT has to bring the batches that cannot be loaded, which callApi
// does not keep. The posting is tried again by the client like any call (a failed connection, a server error): that is safe because every attempt, and
// every replay after a log-in, sends the same Idempotency-Key, and the backend makes one document for it. The key is made once, when the operator is
// asked to save (makeIdempotencyKey), and kept until the call is answered.
export async function callPostLoading(
  deps: ApiClientDeps,
  accessToken: string,
  spec: ScreenSpec,
  values: Values,
  batches: readonly string[],
  idempotencyKey: string,
): Promise<ApiResult> {
  const outcome = await performCall(deps, {
    method: 'POST',
    path: spec.post.path,
    body: buildPostBody(spec, values, batches),
    accessToken,
    headers: { 'Idempotency-Key': idempotencyKey },
  })
  if (outcome.kind !== 'response') return { ok: false, error: failureOf(outcome) }
  if (outcome.status >= 200 && outcome.status < 300) {
    return { ok: true, status: outcome.status, body: outcome.body }
  }
  const code = readProblemCode(outcome.body) ?? 'UNEXPECTED_RESPONSE'
  const conflict = code === 'BATCH_CONFLICT' ? readConflictBatches(outcome.body) : null
  return {
    ok: false,
    error: { code, status: outcome.status, ...(conflict === null ? {} : { batches: conflict }) },
  }
}

// replay is true when the backend answered 200: the same key was posted before, and this is the stored answer.
export type PostedAnswer =
  { ok: true; docId: string; postedAt: string; replay: boolean } | { ok: false; error: ApiFailure }

export function readPosted(result: ApiResult): PostedAnswer {
  if (!result.ok) return result
  const body = result.body
  if (
    !isRecord(body) ||
    !isNonEmptyString(body.docId) ||
    typeof body.postedAt !== 'string' ||
    Number.isNaN(Date.parse(body.postedAt))
  ) {
    return { ok: false, error: unexpected(result.status) }
  }
  return { ok: true, docId: body.docId, postedAt: body.postedAt, replay: result.status === 200 }
}
