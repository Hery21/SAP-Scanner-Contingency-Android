import { signIn } from '../auth/authClient'
import { createMockApiDeps } from '../api/mock/mockDeps'
import type { ApiResult } from '../api/callApi'
import { loadingIwi } from '../modules/pulp/loadingIwi.screen'
import { loadingLcrContainer } from '../modules/pulp/loadingLcrContainer.screen'
import type { ScanList, ScreenSpec } from '../spec/types'
import { createDraftStore, createMemoryDraftAdapter } from './draftStore/draftStore'
import { createLoadingController, type LoadingDeps } from './loadingController'
import { callPostLoading } from './pulpClient'

const NOW = Date.parse('2026-11-17T09:12:30.000Z')
const USER = { whCode: 'A01', whLoc: 'L01', loading: 'X' }
const ok = (body: unknown, status = 200): ApiResult => ({ ok: true, status, body })
const POSTED = ok({ docId: 'IWI5100-000001', postedAt: '2026-11-17T09:12:30.000Z' }, 201)

const store = () => createDraftStore(createMemoryDraftAdapter())
function make(
  drafts: ReturnType<typeof store>,
  over: Partial<LoadingDeps> = {},
  spec = loadingIwi,
) {
  const deps: LoadingDeps = {
    check: async () => ok({ valid: true }),
    loadGrades: async () => ok({ items: [] }),
    post: async () => POSTED,
    makeKey: () => 'key-1',
    draft: {
      load: () => drafts.load('E1', spec.id),
      save: (draft) => drafts.save('E1', spec.id, draft),
      clear: () => drafts.clear('E1', spec.id),
    },
    ...over,
  }
  return { controller: createLoadingController(spec, USER, deps), deps }
}
const VALUES = {
  plant: '5100',
  transId: 'B 1',
  quantity: '2',
  material: '1000234',
  specialGrade: 'SG1',
  sourceStorage: 'MKW',
  destStorage: 'PFW',
  printer: 'KC19',
}
async function fill(controller: ReturnType<typeof make>['controller']) {
  await controller.start()
  for (const [id, value] of Object.entries(VALUES)) controller.setValue(id, value)
  await controller.blur('material')
  await controller.scan('B001')
}

describe('the draft of a loading screen', () => {
  it('brings the form and the batches back, and asks the server again', async () => {
    const drafts = store()
    await fill(make(drafts).controller)
    const check = jest.fn(async () => ok({ valid: true }))
    const second = make(drafts, { check }).controller
    await second.start()
    expect(second.getState().values).toMatchObject(VALUES)
    expect(second.getState().batches).toEqual(['B001'])
    expect(check).toHaveBeenCalled()
    await second.scan('B002')
    expect(second.getState().batches).toEqual(['B001', 'B002'])
  })
  it('drops what no longer fits the screen, and takes the fields of the user from the user', async () => {
    const drafts = store()
    await drafts.save('E1', loadingIwi.id, {
      values: { plant: '9999', transId: 'B 2', whCode: 'ZZ', gone: 'x' },
      batches: ['B001'],
      scannedAt: {},
      key: null,
    })
    const { controller } = make(drafts)
    await controller.start()
    expect(controller.getState().values).toMatchObject({ plant: '', transId: 'B 2', whCode: 'A01' })
    expect(controller.getState().values).not.toHaveProperty('gone')
    expect(controller.getState().batches).toEqual([])
  })
  it('does not bring back a list that the server gives', async () => {
    const drafts = store()
    await drafts.save('E1', loadingLcrContainer.id, {
      values: { transId: 'B 3' },
      batches: ['R1'],
      scannedAt: {},
      key: null,
    })
    const { controller } = make(drafts, {}, loadingLcrContainer)
    await controller.start()
    expect(controller.getState().values.transId).toBe('B 3')
    expect(controller.getState().batches).toEqual([])
  })
  it('saves the key before the post, so that a restart sends the same one', async () => {
    const drafts = store()
    let saved: string | undefined
    const first = make(drafts, {
      post: async () => {
        saved = (await drafts.load('E1', loadingIwi.id))?.key?.value
        return new Promise<ApiResult>(() => undefined)
      },
    }).controller
    await fill(first)
    await first.scan('B002')
    void first.save()
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(saved).toBe('key-1')
    const post = jest.fn(async (_v: unknown, _b: unknown, _key: string) => POSTED)
    const second = make(drafts, { post, makeKey: () => 'key-2' }).controller
    await second.start()
    await second.save()
    expect(post.mock.calls[0]?.[2]).toBe('key-1')
  })
  it('makes one document when the answer of the first post was never seen', async () => {
    const api = createMockApiDeps({ now: () => NOW, sleep: () => Promise.resolve() })
    const session = await signIn(api, { userName: 'operator', password: 'x' })
    if (!session.ok) throw new Error(session.error.code)
    const send: LoadingDeps['post'] = (values, batches, key) =>
      callPostLoading(api, session.session.accessToken, loadingIwi, values, batches, key)
    const drafts = store()
    const answers: ApiResult[] = []
    // The screen is gone (an expired session): the post reaches the server and its answer is never handled.
    const first = make(drafts, {
      post: async (...args) => {
        answers.push(await send(...args))
        return new Promise<ApiResult>(() => undefined)
      },
    }).controller
    await fill(first)
    await first.scan('B002')
    void first.save()
    await new Promise((resolve) => setTimeout(resolve, 20))
    const second = make(drafts, { post: send, makeKey: () => 'key-2' }).controller
    await second.start()
    await second.save()
    expect(answers).toHaveLength(1)
    expect(second.getState().notice).toEqual({ kind: 'posted', docId: 'IWI5100-000001' })
  })
  it('is cleared by a post that the operator sees', async () => {
    const drafts = store()
    const { controller } = make(drafts)
    controller.subscribe(() => undefined)
    await fill(controller)
    await controller.scan('B002')
    await controller.save()
    expect(await drafts.load('E1', loadingIwi.id)).toBeNull()
  })
  it('keeps the document number of a post that nobody was looking at, and shows it once', async () => {
    const drafts = store()
    const { controller } = make(drafts)
    await fill(controller)
    await controller.scan('B002')
    await controller.save()
    const next = make(drafts).controller
    await next.start()
    expect(next.getState().notice).toEqual({ kind: 'posted', docId: 'IWI5100-000001' })
    expect(await drafts.load('E1', loadingIwi.id)).toBeNull()
  })
  it('stays after a post that is refused', async () => {
    const drafts = store()
    const { controller } = make(drafts, {
      post: async () => ({ ok: false, error: { code: 'CONTINGENCY_INACTIVE', status: 403 } }),
    })
    await fill(controller)
    await controller.scan('B002')
    await controller.save()
    expect((await drafts.load('E1', loadingIwi.id))?.batches).toEqual(['B001', 'B002'])
  })
})

describe('Save while a scan is still being checked', () => {
  // A list with no target, which the operator saves.
  const OPEN: ScreenSpec = {
    ...loadingIwi,
    scanList: {
      mode: 'scan',
      input: (loadingIwi.scanList as Extract<ScanList, { mode: 'scan' }>).input,
    },
  }
  async function scanning(answer: ApiResult) {
    let answerBatch: () => void = () => {}
    let held = false
    const check: LoadingDeps['check'] = (_lookup, own) => {
      if (own !== 'batch' || !held) return Promise.resolve(ok({ valid: true }))
      return new Promise((resolve) => {
        answerBatch = () => resolve(answer)
      })
    }
    const { controller } = make(store(), { check }, OPEN)
    await fill(controller)
    held = true
    const scanned = controller.scan('B002')
    const asked = controller.askToSave()
    await Promise.resolve()
    answerBatch()
    await Promise.all([scanned, asked])
    return controller.getState()
  }
  it('asks only after the check, so that the batch is in the document', async () => {
    const state = await scanning(ok({ valid: true }))
    expect(state.batches).toEqual(['B001', 'B002'])
    expect(state.phase).toBe('confirming')
  })
  it('does not ask when that batch is refused, so that the operator sees why', async () => {
    const state = await scanning(ok({ valid: false }))
    expect(state.batches).toEqual(['B001'])
    expect(state.phase).toBe('filling')
    expect(state.notice?.kind).toBe('refused')
  })
})
