import { configure, fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import { freezeAnimations } from '../../components/animationTestSupport'
import { Themed, isChecked, isDisabled } from '../../components/componentTestSupport'
import type { LoadedContext } from '../../devtools/menuBuilder/appContext'
import type { FetchLike } from '../../devtools/menuBuilder/builderClient'
import { aprState } from '../../devtools/menuBuilder/menuBuilder.fixtures'
import type { MenuBuilderDeps } from '../../devtools/menuBuilder/useMenuBuilder'
import { MenuBuilderScreen } from './MenuBuilderScreen'

// The page of the menu builder, drawn as the web build draws it, over a fake of the server of unit 11.1 (nothing here talks to a real server or writes a file).
// The same waits as the other screen tests: the whole suite runs next to many others.
configure({ asyncUtilTimeout: 10000 })
jest.setTimeout(30000)

const animations = freezeAnimations()
beforeEach(() => animations.hold())
afterEach(() => animations.release())

const BASE = 'http://127.0.0.1:8004'
const ICONS = ['pulp', 'apr', 'aprSmg', 'apy', 'truck']
const context: LoadedContext = {
  ok: true,
  context: {
    base: aprState,
    env: {
      around: {
        handwrittenScreenIds: [
          'pulp.loadingIwi',
          'pulp.loadingLcrBreakbulk',
          'pulp.loadingLcrContainer',
        ],
        handwrittenCategoryIds: ['pulp'],
        iconNames: ICONS,
      },
      handwrittenLoadingTypes: [1, 2, 3],
    },
    iconNames: ICONS,
    soonIds: ['aprSmg', 'apy'],
  },
}

type Sent = { path: string; method: string; body: Record<string, unknown> | undefined }

// A fake of the server: the token, the state of the project, a plan that is sent, and a job that is over at the first look.
function fakeBuilder(options: { dirty?: string[]; branch?: string } = {}) {
  const sent: Sent[] = []
  let dryRun = false
  let fileName = ''
  const fetchImpl: FetchLike = (url, init) => {
    const path = url.replace(BASE, '')
    const body =
      init?.body === undefined ? undefined : (JSON.parse(init.body) as Record<string, unknown>)
    sent.push({ path, method: init?.method ?? 'GET', body })
    const answer = (status: number, value: unknown) =>
      Promise.resolve({ status, json: () => Promise.resolve(value) })
    if (path === '/__builder/token') return answer(200, { ok: true, token: 'tok' })
    if (path === '/__builder/state') {
      return answer(200, {
        ok: true,
        branch: options.branch ?? 'feature',
        dirty: options.dirty ?? [],
        moreDirty: 0,
        busy: false,
      })
    }
    if (path === '/__builder/apply-plan') {
      dryRun = body?.dryRun === true
      fileName = String(body?.fileName)
      return answer(202, { ok: true, jobId: 'job1', fileName, dryRun })
    }
    if (path.startsWith('/__builder/job/')) {
      return answer(200, {
        ok: true,
        job: {
          id: 'job1',
          status: 'done',
          phase: dryRun ? 'check' : 'apply',
          dryRun,
          fileName,
          exitCode: 0,
          error: null,
          files: ['src/modules/generated/generatedMenus.ts'],
          commits: ['abc1234 feat(11.5): APR screens'],
          lines: ['fake line from the runner'],
        },
      })
    }
    return answer(404, { ok: false, error: 'There is no such endpoint.' })
  }
  return {
    fetchImpl,
    sent,
    plans: () => sent.filter((call) => call.path === '/__builder/apply-plan'),
  }
}

const instantSleep = (): Promise<void> => Promise.resolve()

function renderPage(deps: Partial<MenuBuilderDeps> = {}, enabled = true) {
  const builder = fakeBuilder()
  render(
    <Themed>
      <MenuBuilderScreen
        enabled={enabled}
        deps={{
          context,
          fetchImpl: builder.fetchImpl,
          sleep: instantSleep,
          intervalMs: 1,
          ...deps,
        }}
      />
    </Themed>,
  )
  return builder
}

const tap = (testID: string) => fireEvent.press(screen.getByTestId(testID))
const type = (testID: string, text: string) =>
  fireEvent.changeText(screen.getByTestId(testID), text)
const valueOf = (testID: string): unknown => screen.getByTestId(testID).props.value
const textOf = (testID: string): unknown => screen.getByTestId(testID).props.children
const projectReady = () =>
  waitFor(() => expect(textOf('project-status')).toBe('Branch feature · 0 files changed'))
const rowIds = (): string[] =>
  screen.getAllByTestId(/^tree-row-/).map((element) => String(element.props.testID))

// A change that makes the draft different from the disk, and a unit and a title, so that a plan can be made.
async function readyToSend() {
  await projectReady()
  tap('tree-row-screen:apr/loadingExample')
  tap('editor-loading-2')
  type('plan-unit', '11.5')
  type('plan-title', 'APR screens')
}

describe('the menu builder page: what it shows', () => {
  it('shows the menu that is on the disk, and the branch of the project', async () => {
    renderPage()
    expect(rowIds()).toEqual([
      'tree-row-category:apr',
      'tree-row-screen:apr/loadingExample',
      'tree-row-group:apr/more',
      'tree-row-screen:apr/more/loadingTwo',
    ])
    await projectReady()
  })

  it('is off outside the web build in development, and shows a notice in its place', () => {
    renderPage({}, false)
    expect(screen.getByTestId('menu-builder-off')).toBeTruthy()
    expect(screen.queryByTestId('tree-panel')).toBeNull()
  })

  it('says why it cannot start when the generated menu is not as the builder writes it', () => {
    renderPage({
      context: { ok: false, error: 'The generated menu has apr / gone with the screen apr.gone.' },
    })
    expect(screen.getByTestId('load-error')).toBeTruthy()
    expect(screen.getByText(/apr\.gone/)).toBeTruthy()
    expect(screen.queryByTestId('tree-panel')).toBeNull()
  })

  it('says how to start the server when it cannot be reached, and sends no plan', async () => {
    renderPage({ fetchImpl: () => Promise.reject(new TypeError('Failed to fetch')) })
    await waitFor(() =>
      expect(String(textOf('project-status'))).toContain('Cannot reach the menu builder server'),
    )
    expect(String(textOf('project-status'))).toContain('npm run builder')
    expect(isDisabled(screen.getByTestId('plan-check'))).toBe(true)
    expect(isDisabled(screen.getByTestId('plan-apply'))).toBe(true)
  })
})

describe('the menu builder page: selecting and editing', () => {
  it('shows the title of what is selected in English, and in Indonesian when that is chosen', () => {
    renderPage()
    expect(screen.getByTestId('editor-empty')).toBeTruthy()
    tap('tree-row-screen:apr/loadingExample')
    expect(valueOf('editor-title')).toBe('Loading Example')
    expect(isChecked(screen.getByTestId('editor-language-en'))).toBe(true)
    tap('editor-language-id')
    expect(valueOf('editor-title')).toBe('Muat Contoh')
    expect(isChecked(screen.getByTestId('editor-language-id'))).toBe(true)
  })

  it('changes a title, and the menu on the page follows', () => {
    renderPage()
    tap('tree-row-screen:apr/loadingExample')
    type('editor-title', 'Loading Example 2')
    expect(screen.getByText('Loading Example 2')).toBeTruthy()
    expect(screen.queryByText('Loading Example')).toBeNull()
  })

  it('changes the loading type and the list of a screen', () => {
    renderPage()
    tap('tree-row-screen:apr/loadingExample')
    expect(isChecked(screen.getByTestId('editor-loading-4'))).toBe(true)
    tap('editor-loading-2')
    expect(isChecked(screen.getByTestId('editor-loading-2'))).toBe(true)
    expect(isChecked(screen.getByTestId('editor-loading-4'))).toBe(false)
    expect(isChecked(screen.getByTestId('editor-list-scan'))).toBe(true)
    tap('editor-list-retrieve')
    expect(isChecked(screen.getByTestId('editor-list-retrieve'))).toBe(true)
    expect(isChecked(screen.getByTestId('editor-list-scan'))).toBe(false)
  })

  it('adds a field of the library to a screen, and takes it out again', () => {
    renderPage()
    tap('tree-row-screen:apr/more/loadingTwo')
    expect(screen.queryByTestId('field-row-printer')).toBeNull()
    tap('field-library')
    tap('field-library-option-printer')
    expect(screen.getByTestId('field-row-printer')).toBeTruthy()
    tap('field-remove-printer')
    expect(screen.queryByTestId('field-row-printer')).toBeNull()
  })

  it('adds a text field that only this screen has', () => {
    renderPage()
    tap('tree-row-screen:apr/more/loadingTwo')
    type('new-field-id', 'note')
    type('new-field-label-en', 'Note')
    type('new-field-label-id', 'Catatan')
    tap('new-field-submit')
    expect(screen.getByTestId('field-row-note')).toBeTruthy()
    expect(valueOf('new-field-id')).toBe('')
  })

  it('starts the inputs of a new field again when another screen is selected, and keeps them when an add is refused', () => {
    renderPage()
    tap('tree-row-screen:apr/more/loadingTwo')
    type('new-field-id', 'note')
    tap('new-field-submit')
    expect(screen.getByText(/in English and in Indonesian/)).toBeTruthy()
    expect(valueOf('new-field-id')).toBe('note')
    tap('tree-row-screen:apr/loadingExample')
    expect(valueOf('new-field-id')).toBe('')
  })

  it('keeps the kind of the new field (a dropdown) after one was added', () => {
    renderPage()
    tap('tree-row-screen:apr/more/loadingTwo')
    tap('new-field-select')
    type('new-field-id', 'shift2')
    type('new-field-label-en', 'Shift')
    type('new-field-label-id', 'Shift')
    type('new-field-options', 'A|Morning|Pagi')
    tap('new-field-submit')
    expect(screen.getByTestId('field-row-shift2')).toBeTruthy()
    expect(isChecked(screen.getByTestId('new-field-select'))).toBe(true)
    expect(valueOf('new-field-options')).toBe('')
  })

  it('says what is wrong with the choices of a dropdown, and adds it when they are right', () => {
    renderPage()
    tap('tree-row-screen:apr/more/loadingTwo')
    tap('new-field-select')
    type('new-field-id', 'shift2')
    type('new-field-label-en', 'Shift')
    type('new-field-label-id', 'Shift')
    type('new-field-options', 'A')
    tap('new-field-submit')
    expect(screen.getByText(/has no English label/)).toBeTruthy()
    expect(screen.queryByTestId('field-row-shift2')).toBeNull()
    type('new-field-options', 'A|Morning|Pagi; B|Night|Malam')
    tap('new-field-submit')
    expect(screen.getByTestId('field-row-shift2')).toBeTruthy()
  })
})

describe('the menu builder page: adding, moving and deleting', () => {
  it('offers the icons that no category uses, the tiles that say "not available yet" first, and not the icon of Pulp or of a category of the draft', () => {
    renderPage()
    expect(
      screen.getAllByTestId(/^add-icon-/).map((element) => String(element.props.testID)),
    ).toEqual(['add-icon-aprSmg', 'add-icon-apy', 'add-icon-truck'])
  })

  it('adds a category, with an icon that takes over a tile that says "not available yet"', () => {
    renderPage()
    tap('add-icon-aprSmg')
    expect(valueOf('add-id')).toBe('aprSmg')
    type('add-title-en', 'APR SMG')
    type('add-title-id', 'APR SMG')
    tap('add-submit')
    expect(screen.getByTestId('tree-row-category:aprSmg')).toBeTruthy()
    expect(valueOf('add-id')).toBe('')
    expect(screen.queryByTestId('add-icon-aprSmg')).toBeNull()
  })

  it('says why an add is refused, and keeps what was typed', () => {
    renderPage()
    type('add-title-en', 'Something')
    tap('add-submit')
    expect(screen.getByText(/must start with a small letter/)).toBeTruthy()
    expect(valueOf('add-title-en')).toBe('Something')
    expect(rowIds()).toHaveLength(4)
  })

  it('adds a screen into the category that is selected, and selects it', () => {
    renderPage()
    tap('tree-row-category:apr')
    tap('add-kind-screen')
    expect(String(textOf('add-into'))).toBe('Goes into apr.')
    type('add-id', 'loadingNew')
    type('add-title-en', 'Loading New')
    type('add-title-id', 'Muat Baru')
    tap('add-submit')
    expect(screen.getByTestId('tree-row-screen:apr/loadingNew')).toBeTruthy()
    expect(valueOf('editor-title')).toBe('Loading New')
  })

  it('keeps the kind that is chosen after an item was added, so that several can be added in a row', () => {
    renderPage()
    tap('tree-row-category:apr')
    tap('add-kind-screen')
    type('add-id', 'first')
    type('add-title-en', 'First')
    type('add-title-id', 'Pertama')
    tap('add-submit')
    expect(screen.getByTestId('tree-row-screen:apr/first')).toBeTruthy()
    expect(isChecked(screen.getByTestId('add-kind-screen'))).toBe(true)
    expect(valueOf('add-id')).toBe('')
    expect(valueOf('add-title-en')).toBe('')
    expect(screen.queryByTestId('add-icon-apy')).toBeNull()
  })

  it('says to select a place first when a group is added with nothing selected', () => {
    renderPage()
    tap('add-kind-group')
    expect(String(textOf('add-into'))).toContain('Select a category or a group first')
  })

  it('moves a screen down among the items next to it, and deletes what is selected', () => {
    renderPage()
    tap('tree-row-screen:apr/loadingExample')
    tap('tree-down')
    expect(rowIds()).toEqual([
      'tree-row-category:apr',
      'tree-row-group:apr/more',
      'tree-row-screen:apr/more/loadingTwo',
      'tree-row-screen:apr/loadingExample',
    ])
    tap('tree-delete')
    expect(screen.queryByTestId('tree-row-screen:apr/loadingExample')).toBeNull()
    expect(rowIds()).toHaveLength(3)
  })

  it('does not move a category, and deletes it with everything in it', () => {
    renderPage()
    tap('tree-row-category:apr')
    expect(isDisabled(screen.getByTestId('tree-up'))).toBe(true)
    expect(isDisabled(screen.getByTestId('tree-down'))).toBe(true)
    tap('tree-delete')
    expect(screen.getByTestId('tree-empty')).toBeTruthy()
  })
})

describe('the menu builder page: the plan', () => {
  it('lists the problems of the draft, with the place of each', () => {
    renderPage()
    tap('tree-row-category:apr')
    tap('editor-language-id')
    type('editor-title', '')
    expect(screen.getByText(/category apr: the title has no id text/)).toBeTruthy()
    expect(String(textOf('problems-count'))).toBe('1 error, 0 warnings')
  })

  it('asks for the unit and the title before it makes a plan, and does not send anything', async () => {
    const builder = renderPage()
    await projectReady()
    tap('tree-row-screen:apr/loadingExample')
    tap('editor-loading-2')
    expect(String(textOf('plan-gate'))).toContain('Enter the unit number and a title')
    expect(isDisabled(screen.getByTestId('plan-check'))).toBe(true)
    expect(builder.plans()).toHaveLength(0)
  })

  it('says that there is nothing to do when the draft is what is on the disk', async () => {
    renderPage()
    await projectReady()
    type('plan-unit', '11.5')
    type('plan-title', 'APR screens')
    expect(String(textOf('plan-gate'))).toContain('nothing to do')
    expect(isDisabled(screen.getByTestId('plan-apply'))).toBe(true)
  })

  it('does not send a plan while files are changed, and says how many', async () => {
    const builder = fakeBuilder({ dirty: ['a.ts', 'b.ts'] })
    renderPage({ fetchImpl: builder.fetchImpl })
    await waitFor(() => expect(textOf('project-status')).toBe('Branch feature · 2 files changed'))
    tap('tree-row-screen:apr/loadingExample')
    tap('editor-loading-2')
    type('plan-unit', '11.5')
    type('plan-title', 'APR screens')
    expect(String(textOf('plan-gate'))).toContain('The working tree is not clean: 2 files changed')
    expect(isDisabled(screen.getByTestId('plan-check'))).toBe(true)
    expect(builder.plans()).toHaveLength(0)
  })

  it('checks the plan as a dry run, and shows what the runner says', async () => {
    const builder = renderPage()
    await readyToSend()
    await waitFor(() => expect(isDisabled(screen.getByTestId('plan-check'))).toBe(false))
    expect(String(textOf('plan-summary'))).toContain('phase11.5-menu-apr-screens.plan.mjs')
    tap('plan-check')
    expect(await screen.findByText('fake line from the runner')).toBeTruthy()
    expect(builder.plans()).toHaveLength(1)
    expect(builder.plans()[0]?.body?.dryRun).toBe(true)
    expect(builder.plans()[0]?.body?.fileName).toBe('phase11.5-menu-apr-screens.plan.mjs')
    expect(String(textOf('run-status'))).toContain('done')
    expect(screen.queryByTestId('run-files')).toBeNull()
  })

  it('applies the plan, shows the files and the commits, and the draft becomes what is on the disk', async () => {
    const builder = renderPage()
    await readyToSend()
    await waitFor(() => expect(isDisabled(screen.getByTestId('plan-apply'))).toBe(false))
    tap('plan-apply')
    expect(await screen.findByTestId('run-files')).toBeTruthy()
    expect(builder.plans()[0]?.body?.dryRun).toBe(false)
    expect(String(textOf('run-files'))).toContain('src/modules/generated/generatedMenus.ts')
    expect(screen.getByText('abc1234 feat(11.5): APR screens')).toBeTruthy()
    await waitFor(() => expect(String(textOf('plan-gate'))).toContain('nothing to do'))
  })

  it('throws the changes away, and goes back to what is on the disk', () => {
    renderPage()
    tap('tree-row-screen:apr/loadingExample')
    type('editor-title', 'Loading Example 2')
    expect(screen.getByText('Loading Example 2')).toBeTruthy()
    tap('plan-discard')
    expect(screen.getByText('Loading Example')).toBeTruthy()
    expect(screen.queryByText('Loading Example 2')).toBeNull()
    expect(screen.getByTestId('editor-empty')).toBeTruthy()
  })
})
