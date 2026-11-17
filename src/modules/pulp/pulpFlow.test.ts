import {
  acceptScan,
  blockers,
  buildPostBody,
  canUseList,
  fieldCheckSignature,
  initialValues,
  isComplete,
  listSignature,
  successText,
  type PassedChecks,
} from '../../spec/engine'
import type { ScreenSpec, UserProfile, Values } from '../../spec/types'
import { loadingIwi } from './loadingIwi.screen'
import { loadingLcrBreakbulk } from './loadingLcrBreakbulk.screen'
import { loadingLcrContainer } from './loadingLcrContainer.screen'

// The three screens, used the way an operator uses them, with the answers of the server made up. These are the rules of the PRD end to end.
const USER: UserProfile = { whCode: 'A01', whLoc: 'L01', loading: 'X' }

// The server says yes to every check that is asked. The tests that need a no say so.
function passEverything(spec: ScreenSpec, values: Values): PassedChecks {
  const passed: Record<string, string> = {}
  for (const field of spec.fields) {
    const signature = fieldCheckSignature(field, values)
    if (signature !== null) passed[field.id] = signature
  }
  return passed
}

const IWI_FORM: Values = {
  plant: '5100',
  transId: 'B 9123 XY',
  quantity: '3',
  material: '1000234',
  specialGrade: 'SG1',
  sourceStorage: 'MKW',
  destStorage: 'PFW',
  printer: 'KC19',
}

describe('Loading IWI, from an empty form to a posted document', () => {
  const start = initialValues(loadingIwi.fields, USER)
  it('starts with the user and the default filled in, and the rest empty', () => {
    expect(start).toMatchObject({
      whCode: 'A01',
      whLoc: 'L01',
      sloc: '1201',
      plant: '',
      quantity: '',
    })
  })
  it('cannot be used while fields are empty: it names every one of them', () => {
    expect(blockers(loadingIwi.fields, start, {})).toEqual([
      'plant',
      'transId',
      'quantity',
      'material',
      'specialGrade',
      'sourceStorage',
      'destStorage',
      'printer',
    ])
  })
  const values = { ...start, ...IWI_FORM }
  it('still cannot be used when the form is full, until the server has accepted the Material', () => {
    expect(blockers(loadingIwi.fields, values, {})).toEqual(['material'])
  })
  it('can be used once the Material is accepted', () => {
    expect(canUseList(loadingIwi.fields, values, passEverything(loadingIwi, values))).toBe(true)
  })
  it('needs the Material again when the plant is changed after it was accepted', () => {
    const passed = passEverything(loadingIwi, values)
    expect(blockers(loadingIwi.fields, { ...values, plant: '5103' }, passed)).toEqual(['material'])
  })
  it('drops the scanned batches when the plant, the material or the special grade changes, but not when the quantity or the truck does', () => {
    const before = listSignature(loadingIwi.scanList, values)
    expect(listSignature(loadingIwi.scanList, { ...values, plant: '5103' })).not.toBe(before)
    expect(listSignature(loadingIwi.scanList, { ...values, material: '2' })).not.toBe(before)
    expect(listSignature(loadingIwi.scanList, { ...values, specialGrade: 'SG2' })).not.toBe(before)
    expect(listSignature(loadingIwi.scanList, { ...values, sloc: '1300' })).not.toBe(before)
    expect(listSignature(loadingIwi.scanList, { ...values, quantity: '9' })).toBe(before)
    expect(listSignature(loadingIwi.scanList, { ...values, transId: 'other' })).toBe(before)
  })
  it('takes three batches, refuses the wrong ones on the way, and is complete at three', () => {
    let batches: readonly string[] = []
    const scan = (code: string, known: boolean) => {
      const outcome = acceptScan(loadingIwi.scanList, values, batches, code, known)
      if (outcome.kind === 'added') batches = outcome.batches
      return outcome
    }
    expect(scan('B001', true).kind).toBe('added')
    expect(scan('B999', false)).toMatchObject({
      kind: 'rejected',
      reason: 'not-in-inventory',
      message: { en: 'Batch not in inventory' },
    })
    expect(scan('B001', true)).toMatchObject({ kind: 'rejected', reason: 'duplicate' })
    expect(scan('B002', true).kind).toBe('added')
    expect(isComplete(loadingIwi.scanList, values, batches)).toBe(false)
    expect(scan('B003', true)).toMatchObject({ kind: 'added', done: true })
    expect(isComplete(loadingIwi.scanList, values, batches)).toBe(true)
    expect(scan('B004', true)).toMatchObject({ kind: 'rejected', reason: 'full' })
    expect(batches).toEqual(['B001', 'B002', 'B003'])
  })
  it('posts the loading type, every field of the form, and the batches, and says the document number', () => {
    const body = buildPostBody(loadingIwi, values, ['B001', 'B002', 'B003'])
    expect(body.loadingType).toBe(1)
    expect(Object.keys(body.header)).toEqual(loadingIwi.fields.map((field) => field.id))
    expect(body.header).toMatchObject({
      whCode: 'A01',
      whLoc: 'L01',
      plant: '5100',
      sloc: '1201',
      quantity: '3',
      printer: 'KC19',
    })
    expect(body.batches).toEqual(['B001', 'B002', 'B003'])
    expect(successText(loadingIwi.post.success, 'IWI5100').en).toBe(
      'IWI successfully posted. IWI# IWI5100',
    )
  })
})

describe('Loading LCR Breakbulk', () => {
  const start = initialValues(loadingLcrBreakbulk.fields, USER)
  const values: Values = {
    ...start,
    plant: '5103',
    transId: 'B 1 AB',
    deliverTo: 'PT Maju',
    sourceStorage: 'PFC',
    specialGrade: 'SG2',
    odNumber: '0080012',
    odItem: '10',
    quantity: '2',
    notaNo: 'N-77',
    material: '1000500',
  }
  it('names its own empty fields, in the order of the form', () => {
    expect(blockers(loadingLcrBreakbulk.fields, start, {})).toEqual([
      'plant',
      'transId',
      'deliverTo',
      'sourceStorage',
      'specialGrade',
      'odNumber',
      'odItem',
      'quantity',
      'notaNo',
      'material',
    ])
  })
  it('can be used once the Material is accepted, and keeps the leading zeros of the OD number', () => {
    expect(
      canUseList(loadingLcrBreakbulk.fields, values, passEverything(loadingLcrBreakbulk, values)),
    ).toBe(true)
    expect(buildPostBody(loadingLcrBreakbulk, values, []).header.odNumber).toBe('0080012')
  })
  it('scans two batches against its own Quantity and posts loading type 2', () => {
    let batches: readonly string[] = []
    for (const code of ['L1', 'L2']) {
      const outcome = acceptScan(loadingLcrBreakbulk.scanList, values, batches, code, true)
      if (outcome.kind === 'added') batches = outcome.batches
    }
    expect(isComplete(loadingLcrBreakbulk.scanList, values, batches)).toBe(true)
    expect(buildPostBody(loadingLcrBreakbulk, values, batches).loadingType).toBe(2)
    expect(successText(loadingLcrBreakbulk.post.success, 'LCR5103').en).toBe(
      'LCR Breakbulk successfully posted. LCR Breakbulk# LCR5103',
    )
  })
})

describe('Loading LCR Container', () => {
  const start = initialValues(loadingLcrContainer.fields, USER)
  const values: Values = {
    ...start,
    plant: '5120',
    portId: 'IDKRC',
    transId: 'B 5 CD',
    containerId: '00123',
    containerType: '999999940',
    sealNo: 'S-9',
    deliverTo: 'Port',
    sourceStorage: 'MKW',
    iwiNo: '17',
    odNumber: '80013',
    odItem: '20',
    material: '1000234',
  }
  it('needs the IWI No. and the Material to be accepted by the server before the list is retrieved', () => {
    expect(blockers(loadingLcrContainer.fields, values, {})).toEqual(['iwiNo', 'material'])
    expect(
      canUseList(loadingLcrContainer.fields, values, passEverything(loadingLcrContainer, values)),
    ).toBe(true)
  })
  it('asks about the IWI again when the plant is changed, and about the Material too, because both depend on it', () => {
    const passed = passEverything(loadingLcrContainer, values)
    expect(blockers(loadingLcrContainer.fields, { ...values, plant: '5100' }, passed)).toEqual([
      'iwiNo',
      'material',
    ])
  })
  it('asks about the Material again, and drops the batches, when the IWI No. is changed', () => {
    const passed = passEverything(loadingLcrContainer, values)
    expect(blockers(loadingLcrContainer.fields, { ...values, iwiNo: '18' }, passed)).toEqual([
      'iwiNo',
      'material',
    ])
    expect(listSignature(loadingLcrContainer.scanList, { ...values, iwiNo: '18' })).not.toBe(
      listSignature(loadingLcrContainer.scanList, values),
    )
  })
  it('keeps the batches when only the truck or the seal changes', () => {
    expect(
      listSignature(loadingLcrContainer.scanList, { ...values, transId: 'other', sealNo: 'S-10' }),
    ).toBe(listSignature(loadingLcrContainer.scanList, values))
  })
  it('is complete with the batches that the server gave, and refuses a scan', () => {
    expect(isComplete(loadingLcrContainer.scanList, values, [])).toBe(false)
    expect(isComplete(loadingLcrContainer.scanList, values, ['R1', 'R2'])).toBe(true)
    expect(acceptScan(loadingLcrContainer.scanList, values, ['R1'], 'R9', true)).toMatchObject({
      kind: 'rejected',
      reason: 'not-scannable',
    })
  })
  it('posts loading type 3 with the retrieved batches, and keeps the zeros of the container number', () => {
    const body = buildPostBody(loadingLcrContainer, values, ['R1', 'R2'])
    expect(body.loadingType).toBe(3)
    expect(body.header.containerId).toBe('00123')
    expect(body.header.containerType).toBe('999999940')
    expect(body.batches).toEqual(['R1', 'R2'])
    expect(successText(loadingLcrContainer.post.success, 'LCRC5120').en).toBe(
      'LCR Container successfully posted. LCR Container# LCRC5120',
    )
  })
})
