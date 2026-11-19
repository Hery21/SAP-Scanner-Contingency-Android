import type { ApiResult } from '../api/callApi'
import { SCREENS } from '../modules/registry'
import { fieldCheckSignature } from '../spec/engine'
import type { Lookup, ScreenSpec, UserProfile, Values } from '../spec/types'
import {
  KEEP_AFTER_POST,
  createLoadingController,
  viewOf,
  type LoadingDeps,
} from './loadingController'

const USER: UserProfile = { whCode: 'A01', whLoc: 'L01', loading: 'X' }
const screenOf = (type: number): ScreenSpec => {
  const found = SCREENS.find((candidate) => candidate.post.loadingType === type)
  if (found === undefined) throw new Error('No screen of loading type ' + type)
  return found
}
const spec = screenOf
const IWI = spec(1)
const CONTAINER = spec(3)
const ok = (body: unknown, status = 200): ApiResult => ({ ok: true, status, body })
const fail = (code: string, status: number | null = 500, batches?: string[]): ApiResult => ({
  ok: false,
  error: { code, status, ...(batches === undefined ? {} : { batches }) } as never,
})
const valid = (yes: boolean) => ok({ valid: yes })
const POSTED = ok({ docId: 'IWI5100-000001', postedAt: '2026-11-17T09:12:30.000Z' }, 201)

// A promise that the test settles when it wants, to make an answer come late.
function gate<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((done) => {
    resolve = done
  })
  return { promise, resolve }
}
const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

type Calls = {
  check: { check: string; own: string | null; values: Values }[]
  post: { batches: readonly string[]; key: string }[]
  grades: number
}
type Fake = {
  calls: Calls
  deps: LoadingDeps
  on: {
    check: (lookup: Lookup, own: string | null, values: Values) => Promise<ApiResult>
    post: (key: string) => Promise<ApiResult>
    grades: () => Promise<ApiResult>
  }
}

// A fake server. By default every check passes, the IWI has two batches, and a posting is made.
function fake(): Fake {
  let keys = 0
  const calls: Calls = { check: [], post: [], grades: 0 }
  const on: Fake['on'] = {
    check: async (lookup) =>
      lookup.check === 'batchesByIwi'
        ? ok({ batches: [{ batch: 'R1' }, { batch: 'R2' }] })
        : valid(true),
    post: async () => POSTED,
    grades: async () => ok({ items: [{ value: 'SG1', label: 'SG1' }] }),
  }
  const deps: LoadingDeps = {
    check: (lookup, own, values) => {
      calls.check.push({ check: lookup.check, own, values })
      return on.check(lookup, own, values)
    },
    loadGrades: () => {
      calls.grades += 1
      return on.grades()
    },
    post: (_values, batches, key) => {
      calls.post.push({ batches, key })
      return on.post(key)
    },
    makeKey: () => 'key-' + ++keys,
  }
  return { calls, deps, on }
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
const CONTAINER_FORM: Values = {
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

function setup(screen: ScreenSpec = IWI, f: Fake = fake()) {
  const controller = createLoadingController(screen, USER, f.deps)
  const fill = (values: Values) => {
    for (const [id, value] of Object.entries(values)) controller.setValue(id, value)
  }
  return { controller, f, fill, state: () => controller.getState() }
}
// A form that is filled in and whose checks have passed: the scan field is open.
async function ready(screen: ScreenSpec = IWI, form: Values = IWI_FORM, f: Fake = fake()) {
  const world = setup(screen, f)
  world.fill(form)
  await world.controller.blur('material')
  await flush()
  return world
}

describe('createLoadingController: the time of a scan', () => {
  it('records when each batch was scanned, by the clock of the deps', async () => {
    const f = fake()
    let clock = Date.UTC(2026, 0, 1, 10, 0, 0)
    f.deps.now = () => clock
    const { controller, state } = await ready(IWI, IWI_FORM, f)
    await controller.scan('B001')
    clock += 5000
    await controller.scan('B002')
    expect(state().scannedAt).toEqual({
      B001: Date.UTC(2026, 0, 1, 10, 0, 0),
      B002: Date.UTC(2026, 0, 1, 10, 0, 5),
    })
  })
  it('forgets the time of a batch that is removed', async () => {
    const { controller, state } = await ready()
    await controller.scan('B001')
    controller.removeBatch('B001')
    expect(state().scannedAt).toEqual({})
  })
  it('starts with no time at all', () => {
    expect(setup().state().scannedAt).toEqual({})
  })
})

describe('createLoadingController: the start', () => {
  it('starts with the values of the user, the default of the screen, and nothing else', () => {
    const { state } = setup()
    expect(state().values).toMatchObject({
      whCode: 'A01',
      whLoc: 'L01',
      sloc: '1201',
      plant: '',
      quantity: '',
    })
    expect(state()).toMatchObject({
      batches: [],
      phase: 'filling',
      notice: null,
      key: null,
      grades: [],
    })
  })
  it('has a value for every field of the screen', () => {
    for (const screen of SCREENS) {
      expect(Object.keys(setup(screen).state().values)).toEqual(
        screen.fields.map((field) => field.id),
      )
    }
  })
  it('asks for the special grades when the screen has that dropdown, and keeps them', async () => {
    const { controller, f, state } = setup()
    await controller.start()
    expect(f.calls.grades).toBe(1)
    expect(state().grades).toEqual([{ value: 'SG1', label: { en: 'SG1', id: 'SG1' } }])
  })
  it('does not ask for them on a screen that has no such dropdown', async () => {
    const { controller, f } = setup(CONTAINER)
    await controller.start()
    expect(f.calls.grades).toBe(0)
  })
  it('says so when the list of the special grades could not be had', async () => {
    const f = fake()
    f.on.grades = async () => fail('NETWORK_ERROR', null)
    const { controller, state } = setup(IWI, f)
    await controller.start()
    expect(state().notice).toEqual({ kind: 'failed', code: 'NETWORK_ERROR' })
    expect(state().grades).toEqual([])
  })
  it('tells a listener after each change, and not after it has been removed', () => {
    const { controller } = setup()
    const listener = jest.fn()
    const stop = controller.subscribe(listener)
    controller.setValue('plant', '5100')
    expect(listener).toHaveBeenCalledTimes(1)
    stop()
    controller.setValue('plant', '5103')
    expect(listener).toHaveBeenCalledTimes(1)
  })
})

describe('setValue', () => {
  it('changes the value, and clears the last notice', async () => {
    const f = fake()
    f.on.grades = async () => fail('NETWORK_ERROR', null)
    const { controller, state } = setup(IWI, f)
    await controller.start()
    controller.setValue('plant', '5100')
    expect(state().values.plant).toBe('5100')
    expect(state().notice).toBeNull()
  })
  it('does not change anything for a field that the screen does not have, or for the same value', () => {
    const { controller, state } = setup()
    const listener = jest.fn()
    controller.subscribe(listener)
    controller.setValue('nothing', 'x')
    controller.setValue('sloc', '1201')
    expect(listener).not.toHaveBeenCalled()
    expect(state().values.nothing).toBeUndefined()
  })
  it('keeps what was typed as it was typed, with its zeros', () => {
    const { controller, state } = setup(CONTAINER)
    controller.setValue('containerId', '00123')
    expect(state().values.containerId).toBe('00123')
  })
  it('is ignored while a posting is under way', async () => {
    const f = fake()
    const late = gate<ApiResult>()
    f.on.post = () => late.promise
    const { controller, state } = await ready(IWI, IWI_FORM, f)
    for (const batch of ['B1', 'B2', 'B3']) await controller.scan(batch)
    const saving = controller.save()
    controller.setValue('transId', 'changed')
    expect(state().values.transId).toBe('B 9123 XY')
    late.resolve(POSTED)
    await saving
  })
})

describe('the batches belong to the question that they were checked against', () => {
  it('drops them when a field that the batch check depends on changes', async () => {
    const { controller, state } = await ready()
    await controller.scan('B1')
    await controller.scan('B2')
    expect(state().batches).toEqual(['B1', 'B2'])
    controller.setValue('plant', '5103')
    expect(state().batches).toEqual([])
  })
  it.each([
    ['material', '1000999'],
    ['specialGrade', 'SG2'],
    ['sloc', '1300'],
  ])('drops them when %s changes', async (id, value) => {
    const { controller, state } = await ready()
    await controller.scan('B1')
    controller.setValue(id, value)
    expect(state().batches).toEqual([])
  })
  it.each([
    ['quantity', '5'],
    ['transId', 'other'],
    ['destStorage', 'MKC'],
    ['printer', 'KC21'],
  ])('keeps them when %s changes, because the check does not depend on it', async (id, value) => {
    const { controller, state } = await ready()
    await controller.scan('B1')
    controller.setValue(id, value)
    expect(state().batches).toEqual(['B1'])
  })
  it('goes back to filling when the form changes while it was asking to save', async () => {
    const { controller, state } = await ready()
    for (const batch of ['B1', 'B2', 'B3']) await controller.scan(batch)
    expect(state().phase).toBe('confirming')
    controller.setValue('quantity', '4')
    expect(state().phase).toBe('filling')
    expect(state().batches).toEqual(['B1', 'B2', 'B3'])
  })
})

describe('the checks of the fields', () => {
  it('asks the server about the Material when the field is left and the fields it depends on are valid, once', async () => {
    const { controller, f, fill } = setup()
    fill(IWI_FORM)
    await controller.blur('material')
    const asked = f.calls.check.filter((call) => call.check === 'material')
    expect(asked).toHaveLength(1)
    expect(asked[0]?.own).toBe('material')
    expect(asked[0]?.values).toMatchObject({ whCode: 'A01', plant: '5100', material: '1000234' })
  })
  it('does not ask while a field that the check depends on is empty', async () => {
    const { controller, f } = setup()
    controller.setValue('material', '1000234')
    await controller.blur('material')
    expect(f.calls.check).toHaveLength(0)
  })
  it('asks when the missing field is filled in later, and a field is left', async () => {
    const { controller, f } = setup()
    controller.setValue('material', '1000234')
    await controller.blur('material')
    controller.setValue('plant', '5100')
    await controller.blur('plant')
    expect(f.calls.check.filter((call) => call.check === 'material')).toHaveLength(1)
  })
  it('does not ask again for the same question', async () => {
    const { controller, f, fill } = setup()
    fill(IWI_FORM)
    await controller.blur('material')
    await controller.blur('material')
    await controller.blur('plant')
    expect(f.calls.check.filter((call) => call.check === 'material')).toHaveLength(1)
  })
  it('asks again when a field that the check depends on changed after it passed', async () => {
    const { controller, f, fill, state } = setup()
    fill(IWI_FORM)
    await controller.blur('material')
    controller.setValue('plant', '5103')
    expect(viewOf(IWI, state()).canScan).toBe(false)
    await controller.blur('plant')
    expect(f.calls.check.filter((call) => call.check === 'material')).toHaveLength(2)
    expect(viewOf(IWI, state()).canScan).toBe(true)
  })
  it('opens the scan field once every check has passed, and not before', async () => {
    const { controller, fill, state } = setup()
    fill(IWI_FORM)
    expect(viewOf(IWI, state()).canScan).toBe(false)
    await controller.blur('material')
    expect(viewOf(IWI, state()).canScan).toBe(true)
  })
  it('says "not found" for a value that the server does not know, and does not open the scan field', async () => {
    const f = fake()
    f.on.check = async () => valid(false)
    const { controller, fill, state } = setup(IWI, f)
    fill(IWI_FORM)
    await controller.blur('material')
    expect(viewOf(IWI, state()).errors.material).toEqual({
      en: 'Material not found',
      id: 'Material tidak ditemukan',
    })
    expect(viewOf(IWI, state()).canScan).toBe(false)
  })
  it('does not ask again about a value that was refused, until it changes', async () => {
    const f = fake()
    f.on.check = async () => valid(false)
    const { controller, fill, state } = setup(IWI, f)
    fill(IWI_FORM)
    await controller.blur('material')
    await controller.blur('plant')
    expect(f.calls.check).toHaveLength(1)
    controller.setValue('material', '1000999')
    expect(viewOf(IWI, state()).errors.material).toBeUndefined()
    await controller.blur('material')
    expect(f.calls.check).toHaveLength(2)
  })
  it('reports a failure of the server as a notice, leaves the field unchecked, and asks again when a field is left', async () => {
    const f = fake()
    let answers = [fail('NETWORK_ERROR', null), valid(true)]
    f.on.check = async () => answers.shift() ?? valid(true)
    const { controller, fill, state } = setup(IWI, f)
    fill(IWI_FORM)
    await controller.blur('material')
    expect(state().notice).toEqual({ kind: 'failed', code: 'NETWORK_ERROR' })
    expect(viewOf(IWI, state()).canScan).toBe(false)
    expect(viewOf(IWI, state()).errors.material).toBeUndefined()
    await controller.blur('material')
    expect(viewOf(IWI, state()).canScan).toBe(true)
    answers = []
  })
  it('treats a throw of the server call as a failure that cannot be read', async () => {
    const f = fake()
    f.on.check = async () => {
      throw new Error('boom')
    }
    const { controller, fill, state } = setup(IWI, f)
    fill(IWI_FORM)
    await controller.blur('material')
    expect(state().notice).toEqual({ kind: 'failed', code: 'UNEXPECTED_RESPONSE' })
  })
  it('does not ask twice for a question that is still under way', async () => {
    const f = fake()
    const late = gate<ApiResult>()
    f.on.check = () => late.promise
    const { controller, fill } = setup(IWI, f)
    fill(IWI_FORM)
    const first = controller.blur('material')
    const second = controller.blur('plant')
    late.resolve(valid(true))
    await Promise.all([first, second])
    expect(f.calls.check.filter((call) => call.check === 'material')).toHaveLength(1)
  })
  it('throws away an answer for a value that has changed meanwhile, and asks about the new one', async () => {
    const f = fake()
    const late = gate<ApiResult>()
    let first = true
    f.on.check = () => {
      if (first) {
        first = false
        return late.promise
      }
      return Promise.resolve(valid(true))
    }
    const { controller, fill, state } = setup(IWI, f)
    fill(IWI_FORM)
    const asking = controller.blur('material')
    controller.setValue('material', '1000999')
    late.resolve(valid(true))
    await asking
    await flush()
    expect(
      f.calls.check.filter((call) => call.check === 'material').map((call) => call.values.material),
    ).toEqual(['1000234', '1000999'])
    const material = IWI.fields.find((field) => field.id === 'material')
    if (material === undefined) throw new Error('The screen has no material field')
    const signature = fieldCheckSignature(material, state().values)
    expect(state().passed.material).toBe(signature)
  })
  it('remembers which fields were left, so that their errors show', async () => {
    const { controller, state } = setup()
    await controller.blur('transId')
    expect(state().touch.touched).toEqual(['transId'])
    expect(viewOf(IWI, state()).errors.transId).toBeDefined()
    expect(viewOf(IWI, state()).errors.quantity).toBeUndefined()
  })
})

describe('scan', () => {
  it('adds a batch that the server knows, and counts it', async () => {
    const { controller, state } = await ready()
    await controller.scan('B001')
    expect(state().batches).toEqual(['B001'])
    expect(state().phase).toBe('filling')
    expect(state().notice).toBeNull()
  })
  it('asks the server about the batch with the fields of the form and the batch', async () => {
    const { controller, f } = await ready()
    await controller.scan('B001')
    const asked = f.calls.check.filter((call) => call.check === 'batch')
    expect(asked).toHaveLength(1)
    expect(asked[0]?.own).toBe('batch')
    expect(asked[0]?.values).toMatchObject({
      whCode: 'A01',
      plant: '5100',
      sloc: '1201',
      material: '1000234',
      specialGrade: 'SG1',
      batch: 'B001',
    })
  })
  it('trims the barcode, in the list and in the question to the server', async () => {
    const { controller, f, state } = await ready()
    await controller.scan('  B001\t')
    expect(state().batches).toEqual(['B001'])
    expect(f.calls.check.filter((call) => call.check === 'batch')[0]?.values.batch).toBe('B001')
  })
  it('does nothing while the form is not complete and checked', async () => {
    const { controller, f, fill, state } = setup()
    fill(IWI_FORM)
    await controller.scan('B001')
    expect(f.calls.check).toHaveLength(0)
    expect(state().batches).toEqual([])
  })
  it('does nothing on a screen that does not scan', async () => {
    const { controller, state } = await ready(CONTAINER, CONTAINER_FORM)
    await controller.blur('iwiNo')
    await controller.scan('B001')
    expect(state().batches).toEqual(['R1', 'R2'])
  })
  it('refuses a batch that the server does not know, and says so in the words of the screen', async () => {
    const f = fake()
    const { controller, state } = await ready(IWI, IWI_FORM, f)
    f.on.check = async () => valid(false)
    await controller.scan('B999')
    expect(state().batches).toEqual([])
    expect(state().notice).toEqual({
      kind: 'refused',
      message: { en: 'Batch not in inventory', id: 'Batch tidak ada di inventori' },
    })
  })
  it('refuses a batch that was already scanned, without asking the server', async () => {
    const { controller, f, state } = await ready()
    await controller.scan('B001')
    const before = f.calls.check.length
    await controller.scan(' B001 ')
    expect(f.calls.check).toHaveLength(before)
    expect(state().batches).toEqual(['B001'])
    expect(state().notice).toEqual({
      kind: 'refused',
      message: { en: 'Batch already scanned', id: 'Batch sudah dipindai' },
    })
  })
  it('ignores an empty scan without asking the server', async () => {
    const { controller, f, state } = await ready()
    const before = f.calls.check.length
    await controller.scan('   ')
    expect(f.calls.check).toHaveLength(before)
    expect(state().notice).toBeNull()
  })
  it('ignores a scan while there is no valid Quantity', async () => {
    const { controller, f, state } = await ready()
    controller.setValue('quantity', '0')
    const before = f.calls.check.length
    await controller.scan('B001')
    expect(f.calls.check).toHaveLength(before)
    expect(state().batches).toEqual([])
  })
  it('reports a failure of the server, and does not add the batch', async () => {
    const f = fake()
    const { controller, state } = await ready(IWI, IWI_FORM, f)
    f.on.check = async () => fail('TIMEOUT', null)
    await controller.scan('B001')
    expect(state().batches).toEqual([])
    expect(state().notice).toEqual({ kind: 'failed', code: 'TIMEOUT' })
  })
  it('asks to save when the count reaches the Quantity, and refuses another scan', async () => {
    const { controller, f, state } = await ready()
    for (const batch of ['B1', 'B2', 'B3']) await controller.scan(batch)
    expect(state().phase).toBe('confirming')
    expect(viewOf(IWI, state()).complete).toBe(true)
    const before = f.calls.check.length
    await controller.scan('B4')
    expect(f.calls.check).toHaveLength(before)
    expect(state().batches).toEqual(['B1', 'B2', 'B3'])
  })
  it('takes scans that come while a check is under way one after the other, in order, and none is lost', async () => {
    const f = fake()
    const gates = [gate<ApiResult>(), gate<ApiResult>()]
    const world = await ready(IWI, IWI_FORM, f)
    let at = 0
    f.on.check = () => (gates[at++] as ReturnType<typeof gate<ApiResult>>).promise
    const first = world.controller.scan('B1')
    const second = world.controller.scan('B2')
    await flush()
    expect(f.calls.check.filter((call) => call.check === 'batch')).toHaveLength(1)
    gates[0]?.resolve(valid(true))
    await flush()
    gates[1]?.resolve(valid(true))
    await Promise.all([first, second])
    expect(world.state().batches).toEqual(['B1', 'B2'])
  })
  it('throws away the answer for a batch when the form changed under it', async () => {
    const f = fake()
    const world = await ready(IWI, IWI_FORM, f)
    const late = gate<ApiResult>()
    f.on.check = () => late.promise
    const scanning = world.controller.scan('B1')
    await flush()
    world.controller.setValue('plant', '5103')
    late.resolve(valid(true))
    await scanning
    expect(world.state().batches).toEqual([])
  })
})

describe('removeBatch and cancel', () => {
  it('takes a batch off the list, and goes back to filling', async () => {
    const { controller, state } = await ready()
    for (const batch of ['B1', 'B2', 'B3']) await controller.scan(batch)
    controller.removeBatch('B2')
    expect(state().batches).toEqual(['B1', 'B3'])
    expect(state().phase).toBe('filling')
  })
  it('ignores a batch that is not on the list, and changes nothing, not even the prompt', async () => {
    const { controller, state } = await ready()
    for (const batch of ['B1', 'B2', 'B3']) await controller.scan(batch)
    const before = state()
    controller.removeBatch('B9')
    expect(state()).toBe(before)
    expect(state().phase).toBe('confirming')
  })
  it('does not take a batch off a list that the server gave', async () => {
    const { controller, state } = await ready(CONTAINER, CONTAINER_FORM)
    await controller.blur('iwiNo')
    controller.removeBatch('R1')
    expect(state().batches).toEqual(['R1', 'R2'])
  })
  it('lets a scan be taken again after a batch was removed from a full list', async () => {
    const { controller, state } = await ready()
    for (const batch of ['B1', 'B2', 'B3']) await controller.scan(batch)
    controller.removeBatch('B3')
    await controller.scan('B4')
    expect(state().batches).toEqual(['B1', 'B2', 'B4'])
  })
  it('closes the prompt on cancel and keeps everything', async () => {
    const { controller, state } = await ready()
    for (const batch of ['B1', 'B2', 'B3']) await controller.scan(batch)
    controller.cancel()
    expect(state().phase).toBe('filling')
    expect(state().batches).toEqual(['B1', 'B2', 'B3'])
    expect(state().values.transId).toBe('B 9123 XY')
  })
  it('does nothing on cancel when there was no prompt', async () => {
    const { controller, state } = await ready()
    const before = state()
    controller.cancel()
    expect(state()).toBe(before)
  })
})

describe('a screen that retrieves its batches (Loading LCR Container)', () => {
  it('asks for the list once the form is complete and the checks have passed, and asks to save', async () => {
    const { controller, f, fill, state } = setup(CONTAINER)
    fill(CONTAINER_FORM)
    await controller.blur('iwiNo')
    const asked = f.calls.check.filter((call) => call.check === 'batchesByIwi')
    expect(asked).toHaveLength(1)
    expect(asked[0]?.own).toBeNull()
    expect(state().batches).toEqual(['R1', 'R2'])
    expect(state().phase).toBe('confirming')
    expect(viewOf(CONTAINER, state()).complete).toBe(true)
  })
  it('checks the IWI number and the material first, with the stricter check for the material', async () => {
    const { controller, f, fill } = setup(CONTAINER)
    fill(CONTAINER_FORM)
    await controller.blur('iwiNo')
    expect(f.calls.check.map((call) => call.check).sort()).toEqual([
      'batchesByIwi',
      'iwi',
      'materialInIwi',
    ])
  })
  it('does not ask for the list while a check has not passed', async () => {
    const f = fake()
    f.on.check = async (lookup) => (lookup.check === 'iwi' ? valid(false) : valid(true))
    const { controller, fill, state } = setup(CONTAINER, f)
    fill(CONTAINER_FORM)
    await controller.blur('iwiNo')
    expect(f.calls.check.filter((call) => call.check === 'batchesByIwi')).toHaveLength(0)
    expect(viewOf(CONTAINER, state()).errors.iwiNo).toEqual({
      en: 'IWI No. not valid',
      id: 'No. IWI tidak valid',
    })
  })
  it('says so when the IWI has no batch, and does not ask to save', async () => {
    const f = fake()
    f.on.check = async (lookup) =>
      lookup.check === 'batchesByIwi' ? ok({ batches: [] }) : valid(true)
    const { controller, fill, state } = setup(CONTAINER, f)
    fill(CONTAINER_FORM)
    await controller.blur('iwiNo')
    expect(state().phase).toBe('filling')
    expect(state().notice).toEqual({
      kind: 'refused',
      message: { en: 'No batches for this IWI', id: 'Tidak ada batch untuk IWI ini' },
    })
  })
  it('reports a failure to get the list, and asks again when a field is left', async () => {
    const f = fake()
    let list = [fail('NETWORK_ERROR', null)]
    f.on.check = async (lookup) =>
      lookup.check === 'batchesByIwi'
        ? (list.shift() ?? ok({ batches: [{ batch: 'R1' }] }))
        : valid(true)
    const { controller, fill, state } = setup(CONTAINER, f)
    fill(CONTAINER_FORM)
    await controller.blur('iwiNo')
    expect(state().notice).toEqual({ kind: 'failed', code: 'NETWORK_ERROR' })
    await controller.blur('iwiNo')
    expect(state().batches).toEqual(['R1'])
    list = []
  })
  it('asks for the list again when the IWI number changes, and not otherwise', async () => {
    const { controller, f, fill, state } = setup(CONTAINER)
    fill(CONTAINER_FORM)
    await controller.blur('iwiNo')
    await controller.blur('plant')
    expect(f.calls.check.filter((call) => call.check === 'batchesByIwi')).toHaveLength(1)
    controller.setValue('iwiNo', '18')
    expect(state().batches).toEqual([])
    await controller.blur('iwiNo')
    expect(f.calls.check.filter((call) => call.check === 'batchesByIwi')).toHaveLength(2)
  })
})

describe('save', () => {
  async function fullIwi(f: Fake = fake()) {
    const world = await ready(IWI, IWI_FORM, f)
    for (const batch of ['B1', 'B2', 'B3']) await world.controller.scan(batch)
    return world
  }
  it('does not post a form that is not complete, and shows every error instead', async () => {
    const { controller, f, state } = setup()
    await controller.save()
    expect(f.calls.post).toHaveLength(0)
    expect(state().touch.submitted).toBe(true)
    expect(Object.keys(viewOf(IWI, state()).errors).length).toBeGreaterThanOrEqual(8)
  })
  it('does not post a form whose batches are not all scanned', async () => {
    const { controller, f, state } = await ready()
    await controller.scan('B1')
    await controller.save()
    expect(f.calls.post).toHaveLength(0)
    expect(state().touch.submitted).toBe(true)
  })
  it('posts the batches with a key, and shows the document number', async () => {
    const { controller, f, state } = await fullIwi()
    await controller.save()
    expect(f.calls.post).toEqual([{ batches: ['B1', 'B2', 'B3'], key: 'key-1' }])
    expect(state().notice).toEqual({ kind: 'posted', docId: 'IWI5100-000001' })
  })
  it('starts a new document after a posting, and keeps the plant and the storage types', async () => {
    const { controller, state } = await fullIwi()
    await controller.save()
    expect(state().values).toMatchObject({
      plant: '5100',
      sourceStorage: 'MKW',
      destStorage: 'PFW',
      whCode: 'A01',
      sloc: '1201',
      transId: '',
      quantity: '',
      material: '',
      specialGrade: '',
      printer: '',
    })
    expect(state()).toMatchObject({
      batches: [],
      phase: 'filling',
      key: null,
      passed: {},
      rejected: {},
    })
    expect(state().touch).toEqual({ touched: [], submitted: false })
  })
  it('keeps what it knows about the special grades after a posting', async () => {
    const world = await fullIwi()
    await world.controller.start()
    await world.controller.save()
    expect(world.state().grades).toHaveLength(1)
  })
  it('keeps exactly the fields that the rule names, and only those that the screen has', () => {
    expect(KEEP_AFTER_POST).toEqual(['plant', 'sourceStorage', 'destStorage'])
  })
  it('keeps the fields of Loading LCR Container that the rule names', async () => {
    const world = await ready(CONTAINER, CONTAINER_FORM)
    await world.controller.blur('iwiNo')
    await world.controller.save()
    expect(world.state().values).toMatchObject({
      plant: '5120',
      sourceStorage: 'MKW',
      transId: '',
      containerId: '',
      iwiNo: '',
    })
    expect(world.state().values.destStorage).toBeUndefined()
  })
  it('is in the posting phase while the server answers, and ignores a second save', async () => {
    const f = fake()
    const late = gate<ApiResult>()
    f.on.post = () => late.promise
    const { controller, state } = await fullIwi(f)
    const first = controller.save()
    expect(state().phase).toBe('posting')
    const second = controller.save()
    late.resolve(POSTED)
    await Promise.all([first, second])
    expect(f.calls.post).toHaveLength(1)
  })
  it('ignores a scan and the removal of a batch while posting', async () => {
    const f = fake()
    const late = gate<ApiResult>()
    f.on.post = () => late.promise
    const { controller, state } = await fullIwi(f)
    const saving = controller.save()
    controller.removeBatch('B1')
    await controller.scan('B9')
    expect(state().batches).toEqual(['B1', 'B2', 'B3'])
    late.resolve(POSTED)
    await saving
  })
  it('keeps the same key when a posting is sent again with the same body, so that it makes one document', async () => {
    const f = fake()
    f.on.post = async () => fail('TIMEOUT', null)
    const { controller, state } = await fullIwi(f)
    await controller.save()
    expect(state().notice).toEqual({ kind: 'failed', code: 'TIMEOUT', retryable: true })
    expect(state().phase).toBe('filling')
    f.on.post = async () => POSTED
    await controller.save()
    expect(f.calls.post.map((call) => call.key)).toEqual(['key-1', 'key-1'])
    expect(state().notice).toEqual({ kind: 'posted', docId: 'IWI5100-000001' })
  })
  it('gets a new key when the body changed after a failed posting', async () => {
    const f = fake()
    f.on.post = async () => fail('NETWORK_ERROR', null)
    const { controller } = await fullIwi(f)
    await controller.save()
    controller.setValue('transId', 'B 1 ZZ')
    await controller.save()
    expect(f.calls.post.map((call) => call.key)).toEqual(['key-1', 'key-2'])
  })
  it('gets a new key for the next document', async () => {
    const f = fake()
    const first = await fullIwi(f)
    await first.controller.save()
    const second = await ready(IWI, IWI_FORM, f)
    for (const batch of ['B1', 'B2', 'B3']) await second.controller.scan(batch)
    await second.controller.save()
    expect(new Set(f.calls.post.map((call) => call.key)).size).toBe(2)
  })
  it('takes off the batches that the server names in a conflict, goes back to filling, and uses a new key', async () => {
    const f = fake()
    f.on.post = async () => fail('BATCH_CONFLICT', 409, ['B2'])
    const { controller, state } = await fullIwi(f)
    await controller.save()
    expect(state().batches).toEqual(['B1', 'B3'])
    expect(state().phase).toBe('filling')
    expect(state().notice).toEqual({ kind: 'failed', code: 'BATCH_CONFLICT' })
    expect(state().key).toBeNull()
    f.on.post = async () => POSTED
    await controller.scan('B4')
    expect(state().phase).toBe('confirming')
    await controller.save()
    expect(f.calls.post.map((call) => call.key)).toEqual(['key-1', 'key-2'])
  })
  it('keeps the list when a conflict names no batch, and the operator can remove one', async () => {
    const f = fake()
    f.on.post = async () => fail('BATCH_CONFLICT', 409)
    const { controller, state } = await fullIwi(f)
    await controller.save()
    expect(state().batches).toEqual(['B1', 'B2', 'B3'])
  })
  it('asks for the list again after a conflict on a screen that retrieves it', async () => {
    const f = fake()
    f.on.post = async () => fail('BATCH_CONFLICT', 409, ['R1'])
    const world = await ready(CONTAINER, CONTAINER_FORM, f)
    await world.controller.blur('iwiNo')
    await world.controller.save()
    expect(f.calls.check.filter((call) => call.check === 'batchesByIwi')).toHaveLength(2)
    expect(world.state().notice).toEqual({ kind: 'failed', code: 'BATCH_CONFLICT' })
  })
  it('gets a new key when the server says that the key was used for another body', async () => {
    const f = fake()
    f.on.post = async () => fail('IDEMPOTENCY_KEY_REUSED', 409)
    const { controller, state } = await fullIwi(f)
    await controller.save()
    expect(state().key).toBeNull()
    expect(state().notice).toEqual({
      kind: 'failed',
      code: 'IDEMPOTENCY_KEY_REUSED',
      retryable: true,
    })
    f.on.post = async () => POSTED
    await controller.save()
    expect(f.calls.post.map((call) => call.key)).toEqual(['key-1', 'key-2'])
  })
  it('keeps everything for any other failure, and says which', async () => {
    const f = fake()
    f.on.post = async () => fail('FORBIDDEN', 403)
    const { controller, state } = await fullIwi(f)
    await controller.save()
    expect(state().batches).toEqual(['B1', 'B2', 'B3'])
    expect(state().notice).toEqual({ kind: 'failed', code: 'FORBIDDEN', retryable: true })
  })
  it('treats an answer that is not a document as a failure that cannot be read', async () => {
    const f = fake()
    f.on.post = async () => ok({ nothing: true }, 201)
    const { controller, state } = await fullIwi(f)
    await controller.save()
    expect(state().notice).toEqual({ kind: 'failed', code: 'UNEXPECTED_RESPONSE', retryable: true })
    expect(state().batches).toHaveLength(3)
  })
  it('does not post after a field that was checked has changed and not been checked again', async () => {
    const { controller, f, state } = await fullIwi()
    controller.setValue('material', '1000999')
    await controller.save()
    expect(f.calls.post).toHaveLength(0)
    expect(state().batches).toEqual([])
  })
  it('goes through the prompt: cancel, and then save with the button', async () => {
    const { controller, f, state } = await fullIwi()
    expect(state().phase).toBe('confirming')
    controller.cancel()
    await controller.save()
    expect(f.calls.post).toHaveLength(1)
  })
})

describe('viewOf', () => {
  it('has no error on a form that was just opened', () => {
    expect(viewOf(IWI, setup().state()).errors).toEqual({})
  })
  it('wants the Quantity as the number of batches, and nothing on a screen that retrieves them', () => {
    const { controller, state } = setup()
    expect(viewOf(IWI, state()).target).toBeNull()
    controller.setValue('quantity', '3')
    expect(viewOf(IWI, state()).target).toBe(3)
    expect(viewOf(CONTAINER, setup(CONTAINER).state()).target).toBeNull()
  })
  it('does not allow a scan on a screen that retrieves its batches', async () => {
    const { controller, fill, state } = setup(CONTAINER)
    fill(CONTAINER_FORM)
    await controller.blur('iwiNo')
    expect(viewOf(CONTAINER, state()).canScan).toBe(false)
  })
  it('keeps the error that a server check gave, whether or not the field was left again', async () => {
    const f = fake()
    f.on.check = async () => valid(false)
    const { controller, fill, state } = setup(IWI, f)
    fill(IWI_FORM)
    await controller.blur('material')
    expect(viewOf(IWI, state()).errors.material?.en).toBe('Material not found')
  })
})
