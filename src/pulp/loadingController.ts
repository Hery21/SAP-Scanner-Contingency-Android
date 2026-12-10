// The behaviour of a loading screen, with no screen in it: the values of the form, which server checks have passed, the batches, the prompt to save, and the
// posting. The screen only draws this state and calls these functions. Every call to the server goes through deps, so a test gives its own and no network or
// React is needed. The rules of a field and of a scan are in src/spec/engine.ts; the answers are read by src/pulp/pulpClient.ts.
import type { ApiErrorCode } from '../api/apiErrors'
import type { ApiResult } from '../api/callApi'
import type { Draft } from './draftStore/draftStore'
import {
  acceptScan,
  buildPostBody,
  canUseList,
  fieldCheckSignature,
  formErrors,
  initialValues,
  isComplete,
  listSignature,
  targetOf,
  type PassedChecks,
} from '../spec/engine'
import { UNTOUCHED, shownErrors, submit, touch, type TouchState } from '../spec/formModel'
import type {
  FieldDef,
  Localized,
  Lookup,
  Option,
  ScreenSpec,
  UserProfile,
  Values,
} from '../spec/types'
import { readCheck, readIwiBatches, readPosted, readSpecialGrades } from './pulpClient'

// The fields that stay filled after a document is posted, because the next truck usually has the same: the plant and the storage types.
export const KEEP_AFTER_POST: readonly string[] = ['plant', 'sourceStorage', 'destStorage']

export type LoadingDeps = {
  // A check of a field or of a scan, or (with no value of its own) the list of the batches of an IWI. The screen wraps it in runWrite.
  check(lookup: Lookup, ownId: string | null, values: Values): Promise<ApiResult>
  loadGrades(): Promise<ApiResult>
  post(values: Values, batches: readonly string[], key: string): Promise<ApiResult>
  makeKey(): string
  // The clock that stamps a scan. Date.now when it is not given.
  now?(): number
  // Where the unfinished work of this screen is kept. Nothing is kept when it is not given.
  draft?: {
    load(): Promise<Draft | null>
    save(draft: Draft): Promise<void>
    clear(): Promise<void>
  }
}

// What the operator is told about the last thing that happened. The screen words it in the language of the moment.
export type Notice =
  | { readonly kind: 'posted'; readonly docId: string }
  | { readonly kind: 'refused'; readonly message: Localized }
  | { readonly kind: 'failed'; readonly code: ApiErrorCode; readonly retryable?: true }

export type Phase = 'filling' | 'confirming' | 'posting'

export type LoadingState = {
  readonly values: Values
  readonly touch: TouchState
  // The server checks that passed, and those that said not valid, each for the exact question that was asked (src/spec/engine.ts, fieldCheckSignature).
  readonly passed: PassedChecks
  readonly rejected: Readonly<Record<string, string>>
  readonly grades: readonly Option[]
  readonly batches: readonly string[]
  // When each scanned batch came in (ms). A batch that was retrieved and not scanned has no time.
  readonly scannedAt: Readonly<Record<string, number>>
  // The question that the batches belong to. When it changes, the batches are dropped.
  readonly batchesFor: string
  readonly phase: Phase
  readonly notice: Notice | null
  // The idempotency key of a posting and the body that it was made for. The same body keeps the same key, so that a posting that is sent again after a
  // timeout makes one document. Another body gets another key.
  readonly key: { readonly value: string; readonly body: string } | null
}

export type LoadingController = {
  getState(): LoadingState
  subscribe(listener: () => void): () => void
  // The special grades, when the screen has that dropdown.
  start(): Promise<void>
  setValue(id: string, value: string): void
  // The operator left a field: it is checked, and so is every field that can be checked now.
  blur(id: string): Promise<void>
  scan(code: string): Promise<void>
  removeBatch(batch: string): void
  cancel(): void
  // Asks "Save or Cancel" for a list that has no target to reach; shows what is missing when the form is not complete.
  askToSave(): Promise<void>
  // Posts when the form is complete, and shows what is missing when it is not.
  save(): Promise<void>
}

async function settle(call: () => Promise<ApiResult>): Promise<ApiResult> {
  try {
    return await call()
  } catch {
    return { ok: false, error: { code: 'UNEXPECTED_RESPONSE', status: null } }
  }
}

function kept(
  times: Readonly<Record<string, number>>,
  keep: (batch: string) => boolean,
): Record<string, number> {
  return Object.fromEntries(Object.entries(times).filter(([batch]) => keep(batch)))
}

export function createLoadingController(
  spec: ScreenSpec,
  user: UserProfile,
  deps: LoadingDeps,
): LoadingController {
  const listeners = new Set<() => void>()
  const inFlight = new Set<string>()
  // The question that the retrieved list was last asked for, so that it is asked once.
  let loadedFor: string | null = null
  let queue: Promise<void> = Promise.resolve()

  function fresh(kept: Values | null, grades: readonly Option[]): LoadingState {
    const values: Record<string, string> = { ...initialValues(spec.fields, user) }
    if (kept !== null) {
      for (const id of KEEP_AFTER_POST) {
        const value = kept[id]
        if (id in values && value !== undefined) values[id] = value
      }
    }
    return {
      values,
      touch: UNTOUCHED,
      passed: {},
      rejected: {},
      grades,
      batches: [],
      scannedAt: {},
      batchesFor: listSignature(spec.scanList, values),
      phase: 'filling',
      notice: null,
      key: null,
    }
  }

  let state = fresh(null, [])

  function set(next: LoadingState): void {
    state = next
    for (const listener of [...listeners]) listener()
  }

  const failed = (code: ApiErrorCode, retryable = false): Notice =>
    retryable ? { kind: 'failed', code, retryable: true } : { kind: 'failed', code }
  const signatureOf = (field: FieldDef): string => fieldCheckSignature(field, state.values) ?? ''
  const ready = (): boolean => canUseList(spec.fields, state.values, state.passed)

  function draftOf(): Draft {
    const { values, batches, scannedAt, key } = state
    return { values, batches, scannedAt, key }
  }
  // Called after every change of the form or the list. The store never throws.
  const keep = (): void => void deps.draft?.save(draftOf())

  // The work that was left on this screen, as far as it still fits it. The fields of the user come from the user, not from the draft, and the
  // server checks are asked again.
  async function restore(): Promise<void> {
    const untouched = state
    const saved = await deps.draft?.load()
    if (saved === undefined || saved === null || state !== untouched) return
    if (saved.posted !== undefined) {
      set({ ...state, notice: { kind: 'posted', docId: saved.posted } })
      await deps.draft?.clear()
      return
    }
    const values: Record<string, string> = { ...state.values }
    for (const field of spec.fields) {
      const value = saved.values[field.id]
      if (value === undefined) continue
      if (field.kind === 'select') {
        const source = field.options
        if (source.from === 'user') continue
        if (source.from === 'static' && !source.options.some((option) => option.value === value))
          continue
      }
      values[field.id] = value
    }
    const list = spec.scanList
    const signature = listSignature(list, values)
    // The batches belong to the values that they were scanned for. A list that the server gives is asked for again.
    const fits = list.mode === 'scan' && listSignature(list, saved.values) === signature
    const batches = fits ? saved.batches : []
    set({
      ...state,
      values,
      batches,
      scannedAt: kept(saved.scannedAt, (batch) => batches.includes(batch)),
      batchesFor: signature,
      key: saved.key,
    })
    await runChecks()
  }

  async function askField(field: FieldDef, lookup: Lookup, signature: string): Promise<void> {
    const flight = field.id + '|' + signature
    inFlight.add(flight)
    const answer = readCheck(await settle(() => deps.check(lookup, field.id, state.values)))
    inFlight.delete(flight)
    // The form changed while the server was thinking: this answer is for another question. Ask the new one.
    if (signatureOf(field) !== signature) {
      await runChecks()
      return
    }
    if (answer.kind === 'valid') {
      set({ ...state, passed: { ...state.passed, [field.id]: signature } })
    } else if (answer.kind === 'invalid') {
      set({ ...state, rejected: { ...state.rejected, [field.id]: signature } })
    } else {
      set({ ...state, notice: failed(answer.error.code) })
    }
    await loadList()
  }

  // The list of a screen that does not scan (Loading LCR Container): asked once the form is complete and its checks have passed.
  async function loadList(): Promise<void> {
    const list = spec.scanList
    if (list.mode !== 'retrieve' || state.phase === 'posting' || !ready()) return
    const signature = listSignature(list, state.values)
    if (loadedFor === signature) return
    loadedFor = signature
    const answer = readIwiBatches(await settle(() => deps.check(list.load, null, state.values)))
    if (listSignature(list, state.values) !== signature) return
    if (!answer.ok) {
      loadedFor = null
      set({ ...state, notice: failed(answer.error.code) })
    } else if (answer.batches.length === 0) {
      set({
        ...state,
        batches: [],
        batchesFor: signature,
        notice: { kind: 'refused', message: list.load.notFound },
      })
    } else {
      // The notice stays: after a conflict it says why the list changed.
      set({
        ...state,
        batches: answer.batches.map((item) => item.batch),
        batchesFor: signature,
        phase: 'confirming',
      })
    }
  }

  async function runChecks(): Promise<void> {
    const asks: Promise<void>[] = []
    for (const field of spec.fields) {
      const lookup = field.lookup
      if (lookup === undefined) continue
      const signature = signatureOf(field)
      if (state.passed[field.id] === signature || state.rejected[field.id] === signature) continue
      // A check is asked only when the field and the fields that it depends on are valid by themselves.
      const needed = new Set([field.id, ...lookup.params])
      const own = formErrors(
        spec.fields.filter((candidate) => needed.has(candidate.id)),
        state.values,
      )
      if (Object.keys(own).length > 0 || inFlight.has(field.id + '|' + signature)) continue
      asks.push(askField(field, lookup, signature))
    }
    asks.push(loadList())
    await Promise.all(asks)
  }

  async function doScan(raw: string): Promise<void> {
    const list = spec.scanList
    // A scanner may fire while the prompt to save is open or the document is being posted: that scan is not taken.
    if (list.mode !== 'scan' || state.phase !== 'filling' || !ready()) return
    // The refusals that need no server are decided first, so that a repeat or an empty scan costs no call.
    const probe = acceptScan(list, state.values, state.batches, raw, true)
    if (probe.kind === 'rejected') {
      if (probe.message !== null)
        set({ ...state, notice: { kind: 'refused', message: probe.message } })
      return
    }
    const signature = listSignature(list, state.values)
    const batch = raw.trim()
    const asked = { ...state.values, [list.input.id]: batch }
    const answer = readCheck(
      await settle(() => deps.check(list.input.lookup, list.input.id, asked)),
    )
    if (listSignature(list, state.values) !== signature || state.phase !== 'filling') return
    if (answer.kind === 'failed') {
      set({ ...state, notice: failed(answer.error.code) })
      return
    }
    const outcome = acceptScan(
      list,
      state.values,
      state.batches,
      batch,
      answer.kind === 'valid',
      answer.kind === 'invalid' ? answer.reason : undefined,
    )
    if (outcome.kind === 'rejected') {
      if (outcome.message !== null)
        set({ ...state, notice: { kind: 'refused', message: outcome.message } })
      return
    }
    set({
      ...state,
      batches: outcome.batches,
      scannedAt: { ...state.scannedAt, [batch]: (deps.now ?? Date.now)() },
      phase: outcome.done ? 'confirming' : 'filling',
      notice: null,
    })
    keep()
  }

  async function save(): Promise<void> {
    if (state.phase === 'posting') return
    if (!isComplete(spec.scanList, state.values, state.batches)) {
      set({ ...state, touch: submit(state.touch) })
      return
    }
    const values = state.values
    const batches = state.batches
    const body = JSON.stringify(buildPostBody(spec, values, batches))
    const key =
      state.key !== null && state.key.body === body ? state.key : { value: deps.makeKey(), body }
    set({ ...state, phase: 'posting', key, notice: null })
    // The key must be on the device before the post leaves: a post that is sent again after a restart makes no second document.
    await deps.draft?.save(draftOf())
    const answer = readPosted(await settle(() => deps.post(values, batches, key.value)))
    if (answer.ok) {
      loadedFor = null
      set({ ...fresh(values, state.grades), notice: { kind: 'posted', docId: answer.docId } })
      // Nobody is looking (the session ended and the screen is gone): keep the number, so that the operator sees it and does not load twice.
      if (listeners.size === 0) await deps.draft?.save({ ...draftOf(), posted: answer.docId })
      else await deps.draft?.clear()
      return
    }
    const error = answer.error
    // A failed post can be sent again as it is, except after a conflict: the batches have changed.
    let next: LoadingState = {
      ...state,
      phase: 'filling',
      notice: failed(error.code, error.code !== 'BATCH_CONFLICT'),
    }
    if (error.code === 'IDEMPOTENCY_KEY_REUSED') next = { ...next, key: null }
    if (error.code === 'BATCH_CONFLICT') {
      const gone = error.batches ?? []
      if (spec.scanList.mode === 'scan') {
        next = {
          ...next,
          key: null,
          batches: state.batches.filter((batch) => !gone.includes(batch)),
          scannedAt: kept(state.scannedAt, (batch) => !gone.includes(batch)),
        }
      } else {
        // The retrieved list is out of date: ask for it again.
        loadedFor = null
        next = { ...next, key: null, batches: [], scannedAt: {} }
      }
    }
    set(next)
    keep()
    if (error.code === 'BATCH_CONFLICT') await loadList()
  }

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    async start() {
      await restore()
      const hasGrades = spec.fields.some(
        (field) => field.kind === 'select' && field.options.from === 'master',
      )
      if (!hasGrades) return
      const answer = readSpecialGrades(await settle(() => deps.loadGrades()))
      if (answer.ok) set({ ...state, grades: answer.options })
      else set({ ...state, notice: failed(answer.error.code) })
    },
    setValue(id, value) {
      if (state.phase === 'posting' || state.values[id] === undefined || state.values[id] === value)
        return
      const values = { ...state.values, [id]: value }
      const signature = listSignature(spec.scanList, values)
      const dropped = signature !== state.batchesFor
      if (dropped) loadedFor = null
      set({
        ...state,
        values,
        phase: 'filling',
        notice: null,
        batches: dropped ? [] : state.batches,
        scannedAt: dropped ? {} : state.scannedAt,
        batchesFor: signature,
      })
      keep()
    },
    async blur(id) {
      set({ ...state, touch: touch(state.touch, id) })
      await runChecks()
    },
    scan(code) {
      queue = queue.then(() => doScan(code))
      return queue
    },
    removeBatch(batch) {
      if (
        state.phase === 'posting' ||
        spec.scanList.mode !== 'scan' ||
        !state.batches.includes(batch)
      )
        return
      set({
        ...state,
        batches: state.batches.filter((candidate) => candidate !== batch),
        scannedAt: kept(state.scannedAt, (candidate) => candidate !== batch),
        phase: 'filling',
        notice: null,
      })
      keep()
    },
    cancel() {
      if (state.phase === 'confirming') set({ ...state, phase: 'filling' })
    },
    askToSave() {
      const before = state.notice
      // After the scans that are still being checked: their batches belong to the document.
      queue = queue.then(() => {
        // A scan that was refused or failed meanwhile is shown instead; the operator presses Save again.
        if (state.phase !== 'filling' || (state.notice !== null && state.notice !== before)) return
        if (isComplete(spec.scanList, state.values, state.batches))
          set({ ...state, phase: 'confirming' })
        else set({ ...state, touch: submit(state.touch) })
      })
      return queue
    },
    save,
  }
}

// What the screen draws, worked out from the state: the errors to show (those of the fields that were left or checked, and the "not found" of a server check),
// whether a scan is allowed, how many batches are wanted, and whether the form is complete.
export function viewOf(spec: ScreenSpec, state: LoadingState) {
  const errors: Record<string, Localized> = {
    ...shownErrors(spec.fields, state.values, state.touch),
  }
  for (const field of spec.fields) {
    if (
      field.lookup !== undefined &&
      state.rejected[field.id] === (fieldCheckSignature(field, state.values) ?? '')
    ) {
      errors[field.id] = field.lookup.notFound
    }
  }
  return {
    errors,
    canScan: spec.scanList.mode === 'scan' && canUseList(spec.fields, state.values, state.passed),
    target: targetOf(spec.scanList, state.values),
    complete: isComplete(spec.scanList, state.values, state.batches),
  }
}
