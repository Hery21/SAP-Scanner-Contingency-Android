import specialGradesExamples from '../../api/components/examples/master.special-grades.json'
import iwiBatchesExamples from '../../api/components/examples/pulp.iwi-batches.json'
import batchExamples from '../../api/components/examples/pulp.validate-batch.json'
import loadingsExamples from '../../api/components/examples/pulp.loadings.json'
import materialExamples from '../../api/components/examples/pulp.validate-material.json'
import type { ApiResult } from '../api/callApi'
import { readCheck, readIwiBatches, readPosted, readSpecialGrades } from './pulpClient'

const ok = (body: unknown, status = 200): ApiResult => ({ ok: true, status, body })
const failed: ApiResult = { ok: false, error: { code: 'NETWORK_ERROR', status: null } }
const unexpected = (status: number) => ({ code: 'UNEXPECTED_RESPONSE', status })

describe('readCheck', () => {
  it('says valid for the contract example of a value that passes, for every check', () => {
    expect(readCheck(ok(materialExamples.valid.value))).toEqual({ kind: 'valid' })
    expect(readCheck(ok(batchExamples.valid.value))).toEqual({ kind: 'valid' })
  })
  it('says invalid for the contract example of a value that does not pass: it is an answer, not a failure', () => {
    expect(readCheck(ok(materialExamples.notValid.value))).toEqual({ kind: 'invalid' })
    expect(readCheck(ok(batchExamples.notValid.value))).toEqual({ kind: 'invalid' })
  })
  it('passes a failure on, as it is', () => {
    expect(readCheck(failed)).toEqual({
      kind: 'failed',
      error: { code: 'NETWORK_ERROR', status: null },
    })
    const refused: ApiResult = { ok: false, error: { code: 'FORBIDDEN', status: 403 } }
    expect(readCheck(refused)).toEqual({
      kind: 'failed',
      error: { code: 'FORBIDDEN', status: 403 },
    })
  })
  it.each([
    ['no body', undefined],
    ['text', 'OK'],
    ['an array', []],
    ['null', null],
    ['an object without valid', {}],
    ['valid as text', { valid: 'true' }],
    ['valid as a number', { valid: 1 }],
    ['valid as null', { valid: null }],
  ])('does not understand %s, and says so with the status', (_what, body) => {
    expect(readCheck(ok(body, 200))).toEqual({ kind: 'failed', error: unexpected(200) })
  })
  it('keeps the status of the answer that it did not understand', () => {
    expect(readCheck(ok({}, 204))).toEqual({ kind: 'failed', error: unexpected(204) })
  })
})

describe('readSpecialGrades', () => {
  it('gives the dropdown options of the contract example, with the label in both languages', () => {
    const answer = readSpecialGrades(ok(specialGradesExamples.success.value))
    expect(answer).toEqual({
      ok: true,
      options: [
        { value: 'SG1', label: { en: 'SG1', id: 'SG1' } },
        { value: 'SG2', label: { en: 'SG2 - Export', id: 'SG2 - Export' } },
        { value: 'SG3', label: { en: 'SG3', id: 'SG3' } },
      ],
    })
  })
  it('uses the value as the label when the label is empty', () => {
    const answer = readSpecialGrades(ok({ items: [{ value: 'SG9', label: '' }] }))
    expect(answer).toEqual({
      ok: true,
      options: [{ value: 'SG9', label: { en: 'SG9', id: 'SG9' } }],
    })
  })
  it('gives an empty list as an answer', () => {
    expect(readSpecialGrades(ok({ items: [] }))).toEqual({ ok: true, options: [] })
  })
  it('keeps the order of the server', () => {
    const answer = readSpecialGrades(
      ok({
        items: [
          { value: 'B', label: 'b' },
          { value: 'A', label: 'a' },
        ],
      }),
    )
    expect(answer.ok ? answer.options.map((option) => option.value) : null).toEqual(['B', 'A'])
  })
  it('passes a failure on', () => {
    expect(readSpecialGrades(failed)).toEqual({
      ok: false,
      error: { code: 'NETWORK_ERROR', status: null },
    })
  })
  it.each([
    ['no body', undefined],
    ['no items', {}],
    ['items that are not a list', { items: 'SG1' }],
    ['an item that is not an object', { items: ['SG1'] }],
    ['an item without a value', { items: [{ label: 'x' }] }],
    ['an item with an empty value', { items: [{ value: '', label: 'x' }] }],
    ['an item with a value that is a number', { items: [{ value: 1, label: 'x' }] }],
    ['an item without a label', { items: [{ value: 'SG1' }] }],
    ['an item with a label that is a number', { items: [{ value: 'SG1', label: 2 }] }],
    ['one good item and one bad one', { items: [{ value: 'SG1', label: 'x' }, { label: 'y' }] }],
  ])('does not understand %s', (_what, body) => {
    expect(readSpecialGrades(ok(body))).toEqual({ ok: false, error: unexpected(200) })
  })
})

describe('readIwiBatches', () => {
  it('gives the batches of the contract example, with their quantities', () => {
    expect(readIwiBatches(ok(iwiBatchesExamples.threeBatches.value))).toEqual({
      ok: true,
      batches: [
        { batch: 'B001', quantity: 1000 },
        { batch: 'B002', quantity: 1000 },
        { batch: 'B003', quantity: 1000 },
      ],
    })
  })
  it('gives no batches as an answer, and not as a failure', () => {
    expect(readIwiBatches(ok(iwiBatchesExamples.noBatches.value))).toEqual({
      ok: true,
      batches: [],
    })
  })
  it('keeps a batch that has no quantity, without a quantity', () => {
    const answer = readIwiBatches(ok({ batches: [{ batch: 'B001' }] }))
    expect(answer).toEqual({ ok: true, batches: [{ batch: 'B001' }] })
    expect(answer.ok && 'quantity' in (answer.batches[0] ?? {})).toBe(false)
  })
  it('keeps a quantity of 0', () => {
    expect(readIwiBatches(ok({ batches: [{ batch: 'B001', quantity: 0 }] }))).toEqual({
      ok: true,
      batches: [{ batch: 'B001', quantity: 0 }],
    })
  })
  it('keeps the order of the server', () => {
    const answer = readIwiBatches(ok({ batches: [{ batch: 'B2' }, { batch: 'B1' }] }))
    expect(answer.ok ? answer.batches.map((item) => item.batch) : null).toEqual(['B2', 'B1'])
  })
  it('passes a failure on', () => {
    expect(readIwiBatches(failed)).toEqual({
      ok: false,
      error: { code: 'NETWORK_ERROR', status: null },
    })
  })
  it.each([
    ['no body', undefined],
    ['no batches', {}],
    ['batches that are not a list', { batches: 'B001' }],
    ['a batch that is not an object', { batches: ['B001'] }],
    ['a batch with an empty number', { batches: [{ batch: '' }] }],
    ['a batch number that is a number', { batches: [{ batch: 1 }] }],
    ['a quantity that is text', { batches: [{ batch: 'B001', quantity: '1000' }] }],
    ['a quantity that is null', { batches: [{ batch: 'B001', quantity: null }] }],
  ])('does not understand %s', (_what, body) => {
    expect(readIwiBatches(ok(body))).toEqual({ ok: false, error: unexpected(200) })
  })
})

describe('readPosted', () => {
  const posted = loadingsExamples.posted.value
  it('gives the document of the contract example, and says that it is not a replay on a 201', () => {
    expect(readPosted(ok(posted, 201))).toEqual({
      ok: true,
      docId: 'IWI5100-000001',
      postedAt: '2026-11-17T09:12:30.000Z',
      replay: false,
    })
  })
  it('says that it is a replay on a 200: the same key was posted before', () => {
    const answer = readPosted(ok(posted, 200))
    expect(answer.ok && answer.replay).toBe(true)
  })
  it('passes a failure on, with the batches of a conflict', () => {
    const conflict: ApiResult = {
      ok: false,
      error: { code: 'BATCH_CONFLICT', status: 409, batches: ['B002'] },
    }
    expect(readPosted(conflict)).toEqual(conflict)
  })
  it.each([
    ['no body', undefined],
    ['no document number', { postedAt: '2026-11-17T09:12:30.000Z' }],
    ['an empty document number', { docId: '', postedAt: '2026-11-17T09:12:30.000Z' }],
    ['a document number that is a number', { docId: 5, postedAt: '2026-11-17T09:12:30.000Z' }],
    ['no time', { docId: 'IWI5100-000001' }],
    ['a time that is not a date', { docId: 'IWI5100-000001', postedAt: 'yesterday' }],
    ['a time that is a number', { docId: 'IWI5100-000001', postedAt: 5 }],
  ])('does not understand %s, and says so with the status', (_what, body) => {
    expect(readPosted(ok(body, 201))).toEqual({ ok: false, error: unexpected(201) })
  })
})
