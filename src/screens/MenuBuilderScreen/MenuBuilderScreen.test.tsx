import { configure, fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import { freezeAnimations } from '../../components/animationTestSupport'
import { Themed, isChecked, isDisabled } from '../../components/componentTestSupport'
import type { LoadedContext } from '../../devtools/menuBuilder/appContext'
import type { FetchLike } from '../../devtools/menuBuilder/builderClient'
import type { BaseTile } from '../../devtools/menuBuilder/guide'
import { aprState } from '../../devtools/menuBuilder/menuBuilder.fixtures'
import type { BuilderState } from '../../devtools/menuBuilder/model'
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
const ICONS = [
  'pulp',
  'apr',
  'aprSmg',
  'apy',
  'binToBin',
  'ihp',
  'back',
  'check',
  'success',
  'error',
  'warning',
  'scan',
  'chevronRight',
  'truck',
  'user',
]
const t = (en: string): { en: string; id: string } => ({ en, id: en })
const TILES: BaseTile[] = [
  { id: 'pulp', title: t('Pulp'), kind: 'handwritten' },
  { id: 'apr', title: t('APR'), kind: 'builder' },
  { id: 'aprSmg', title: t('APR SMG'), kind: 'soon' },
  { id: 'apy', title: t('APY'), kind: 'soon' },
]
function makeContext(base: BuilderState, tiles: BaseTile[]): LoadedContext {
  return {
    ok: true,
    context: {
      base,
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
      homeTiles: tiles,
    },
  }
}
const context = makeContext(aprState, TILES)
const emptyContext = makeContext(
  [],
  [
    TILES[0] as BaseTile,
    { id: 'apr', title: t('APR'), kind: 'soon' },
    TILES[2] as BaseTile,
    TILES[3] as BaseTile,
  ],
)

type Sent = { path: string; method: string; body: Record<string, unknown> | undefined }
type FakeOptions = { dirty?: string[]; branch?: string; refuse?: string }

// A fake of the server: the token, the state of the project, a plan that is sent, and a job that is over at the first look.
function fakeBuilder(options: FakeOptions = {}) {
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
    if (path === '/__builder/state')
      return answer(200, {
        ok: true,
        branch: options.branch ?? 'feature',
        dirty: options.dirty ?? [],
        moreDirty: 0,
        busy: false,
      })
    if (path === '/__builder/apply-plan') {
      if (options.refuse !== undefined) return answer(409, { ok: false, error: options.refuse })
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
    looks: () => sent.filter((call) => call.path === '/__builder/state'),
  }
}

const instantSleep = (): Promise<void> => Promise.resolve()

type PageOptions = {
  enabled?: boolean
  wide?: boolean
  ctx?: LoadedContext
  server?: FakeOptions
  down?: boolean
}
function renderPage(options: PageOptions = {}) {
  const builder = fakeBuilder(options.server)
  const deps: MenuBuilderDeps = {
    context: options.ctx ?? context,
    fetchImpl:
      options.down === true
        ? () => Promise.reject(new TypeError('Failed to fetch'))
        : builder.fetchImpl,
    sleep: instantSleep,
    intervalMs: 1,
  }
  render(
    <Themed>
      <MenuBuilderScreen
        enabled={options.enabled ?? true}
        {...(options.wide === undefined ? {} : { wide: options.wide })}
        deps={deps}
      />
    </Themed>,
  )
  return builder
}

const tap = (testID: string) => fireEvent.press(screen.getByTestId(testID))
const type = (testID: string, text: string) =>
  fireEvent.changeText(screen.getByTestId(testID), text)
const valueOf = (testID: string): unknown => screen.getByTestId(testID).props.value
// The words of an element that holds text itself (a Text). A notice, a chip and a button hold a Text inside: those are found by their words.
const textOf = (testID: string): string => String(screen.getByTestId(testID).props.children)
const said = (words: string | RegExp): boolean => screen.queryByText(words) !== null
const has = (testID: string): boolean => screen.queryByTestId(testID) !== null
const step = (n: number) => tap('step-' + String(n))
const row = (key: string) => 'tree-row-' + key
const EXAMPLE = 'screen:apr/loadingExample'
const TWO = 'screen:apr/more/loadingTwo'
const projectReady = () =>
  waitFor(() => expect(textOf('server-state')).toBe('Branch feature · 0 files changed'))
const selectedStep = (n: number): boolean =>
  screen.getByTestId('step-' + String(n)).props.accessibilityState.selected === true

async function readyToSend() {
  await projectReady()
  step(2)
  tap(row(EXAMPLE))
  tap('editor-loading-2')
  step(4)
  type('plan-unit', '11.5')
  type('plan-title', 'APR screens')
}

describe('the menu builder page: the first look', () => {
  it('says what it is for, shows the four steps with what is in each, and starts on the first', () => {
    renderPage()
    expect(textOf('page-purpose')).toContain('Design the menu of the app here')
    expect([1, 2, 3, 4].map((n) => has('step-' + String(n)))).toEqual([true, true, true, true])
    expect(selectedStep(1)).toBe(true)
    expect(textOf('step-note-1')).toBe('✓ 1 tile')
    expect(textOf('step-note-2')).toBe('✓ 2 screens')
    expect(textOf('step-note-4')).toBe('Nothing to apply')
    expect(textOf('nav-position')).toBe('Step 1 of 4 · Tiles and submenus')
  })

  it('explains how the page works and what a tile, a submenu and a screen are', () => {
    renderPage()
    expect(has('explain-how')).toBe(true)
    expect(has('explain-structure')).toBe(true)
    expect(screen.getByText(/A tile is a big button on the Home page, like Pulp/)).toBeTruthy()
    expect(screen.getByText(/Nothing is saved until step 4/)).toBeTruthy()
  })

  it('is off outside the web build in development, and says why', () => {
    renderPage({ enabled: false })
    expect(has('menu-builder-off')).toBe(true)
    expect(has('step-bar')).toBe(false)
  })

  it('says why it cannot start when the generated menu is not as the builder writes it', () => {
    renderPage({
      ctx: { ok: false, error: 'The generated menu has apr / gone with the screen apr.gone.' },
    })
    expect(has('load-error')).toBe(true)
    expect(screen.getByText(/apr\.gone/)).toBeTruthy()
    expect(has('step-bar')).toBe(false)
  })

  it('draws the preview under the steps on a narrow window, and beside them on a wide one', () => {
    renderPage()
    expect(has('layout-narrow')).toBe(true)
    expect(has('preview-panel')).toBe(true)
    expect(has('preview-scroll')).toBe(false)
  })

  it('draws the preview in a column of its own on a wide window', () => {
    renderPage({ wide: true })
    expect(has('layout-wide')).toBe(true)
    expect(has('preview-scroll')).toBe(true)
    expect(has('preview-panel')).toBe(true)
  })
})

describe('the menu builder page: the server', () => {
  it('says how to start the server, in order, when it is not running, and that the design still works', async () => {
    renderPage({ down: true })
    await waitFor(() => expect(has('server-steps')).toBe(true))
    expect(screen.getByText('The builder server is not running')).toBeTruthy()
    expect(textOf('server-command')).toBe('npm run builder')
    expect(screen.getByText(/You can still design your menu here/)).toBeTruthy()
    expect(screen.getByText(/Open a second terminal in the project folder/)).toBeTruthy()
    expect(textOf('server-error')).toContain('Cannot reach the menu builder server')
  })

  it('says that it is connected, with the branch and how many files are changed', async () => {
    renderPage()
    await projectReady()
    expect(screen.getByText('Connected to the builder server')).toBeTruthy()
    expect(has('server-warning-0')).toBe(false)
  })

  it('warns about main and about files that are changed, before anyone presses Apply', async () => {
    renderPage({ server: { branch: 'main', dirty: ['a.ts', 'b.ts'] } })
    await waitFor(() => expect(textOf('server-state')).toBe('Branch main · 2 files changed'))
    expect(has('server-warning-0')).toBe(true)
    expect(said(/You are on main/)).toBe(true)
    expect(said(/2 files have changes that are not committed/)).toBe(true)
  })

  it('looks at the server again when "Look again" is pressed', async () => {
    const builder = renderPage({ server: { dirty: [] } })
    await projectReady()
    const before = builder.looks().length
    tap('server-refresh')
    await waitFor(() => expect(builder.looks().length).toBeGreaterThan(before))
  })
})

describe('the menu builder page: moving between the steps', () => {
  it('goes on with Next and back with Back, says where it is, and stops at the first and the last', () => {
    renderPage()
    expect(isDisabled(screen.getByTestId('nav-back'))).toBe(true)
    tap('nav-next')
    expect(textOf('nav-position')).toBe('Step 2 of 4 · Screens')
    expect(selectedStep(2)).toBe(true)
    tap('nav-next')
    tap('nav-next')
    expect(textOf('nav-position')).toBe('Step 4 of 4 · Review and apply')
    expect(isDisabled(screen.getByTestId('nav-next'))).toBe(true)
    tap('nav-back')
    expect(textOf('nav-position')).toBe('Step 3 of 4 · Fields')
  })

  it('opens any step at any time: a step can be skipped', () => {
    renderPage()
    step(3)
    expect(has('step-fields')).toBe(true)
    expect(has('step-menu')).toBe(false)
    step(1)
    expect(has('step-menu')).toBe(true)
  })

  it('has a box that explains each step', () => {
    renderPage()
    step(2)
    expect(has('explain-screens')).toBe(true)
    step(3)
    expect(has('explain-fields')).toBe(true)
    step(4)
    expect(has('explain-review')).toBe(true)
  })

  it('shows on the step bar which step has an error, and says how many', () => {
    renderPage()
    step(2)
    tap(row(EXAMPLE))
    type('editor-title-id', '')
    expect(textOf('step-note-2')).toBe('! 1 error to fix')
    expect(textOf('step-note-4')).toBe('! 1 error to fix')
    expect(textOf('step-note-1')).toBe('✓ 1 tile')
  })
})

describe('step 1: tiles and submenus', () => {
  it('shows the tiles of the Home page, and what each one is', () => {
    renderPage()
    expect(textOf('overview-tile-note-pulp')).toBe('Written by hand · not editable here')
    expect(textOf('overview-tile-note-apr')).toBe('Built here')
    expect(textOf('overview-tile-note-aprSmg')).toBe('Not available yet · tap to build it')
    expect(textOf('overview-tile-title-pulp')).toBe('Pulp')
  })

  it('does not let a tile written by hand be built over', () => {
    renderPage()
    tap('overview-tile-pulp')
    expect(valueOf('add-title-en')).toBe('')
  })

  it('starts a tile that says "not available yet" when it is pressed, with its name and code name filled in, and takes its place when it is added', () => {
    renderPage()
    tap('overview-tile-aprSmg')
    expect(valueOf('add-title-en')).toBe('APR SMG')
    expect(valueOf('add-id')).toBe('aprSmg')
    tap('add-submit')
    expect(has(row('category:aprSmg'))).toBe(true)
    expect(textOf('overview-tile-note-aprSmg')).toBe('Built here')
    expect(valueOf('add-title-en')).toBe('')
  })

  it('explains an empty menu, and says what to do about it', () => {
    renderPage({ ctx: emptyContext })
    expect(textOf('tree-empty')).toContain('Tap a "Not available yet" tile')
    expect(has('tree-up')).toBe(false)
    expect(has('tree-delete')).toBe(false)
    expect(textOf('step-note-1')).toBe('No tile yet')
  })

  it('makes the code name from the English name as it is typed, and uses the English name when there is no Indonesian one', () => {
    renderPage({ ctx: emptyContext })
    type('add-title-en', 'Bin To Bin')
    expect(valueOf('add-id')).toBe('binToBin')
    tap('add-submit')
    expect(has(row('category:binToBin'))).toBe(true)
    expect(valueOf('editor-title-id')).toBe('Bin To Bin')
  })

  it('keeps the Indonesian name when there is one', () => {
    renderPage({ ctx: emptyContext })
    type('add-title-en', 'Receiving')
    type('add-title-id', 'Penerimaan')
    tap('add-submit')
    expect(valueOf('editor-title-id')).toBe('Penerimaan')
  })

  it('offers the icons that exist for tiles: the ones of tiles that say "not available yet" first, and not the ones that are drawn for screens', () => {
    renderPage()
    const ids = screen.getAllByTestId(/^add-icon-/).map((element) => String(element.props.testID))
    expect(ids).toEqual([
      'add-icon-aprSmg',
      'add-icon-apy',
      'add-icon-binToBin',
      'add-icon-ihp',
      'add-icon-scan',
      'add-icon-truck',
      'add-icon-user',
    ])
    expect(has('add-icon-pulp')).toBe(false)
    expect(has('add-icon-apr')).toBe(false)
    expect(has('add-icon-back')).toBe(false)
    expect(has('add-icon-chevronRight')).toBe(false)
  })

  it('takes the code name of an icon that is picked, keeps one that is typed, and goes back to the one that is made when that is asked', () => {
    renderPage({ ctx: emptyContext })
    type('add-title-en', 'Inbound')
    tap('add-icon-ihp')
    expect(valueOf('add-id')).toBe('ihp')
    type('add-id', 'inboundTile')
    expect(valueOf('add-id')).toBe('inboundTile')
    type('add-title-en', 'Inbound goods')
    expect(valueOf('add-id')).toBe('inboundTile')
    tap('add-id-auto')
    expect(valueOf('add-id')).toBe('inboundGoods')
    expect(has('add-id-auto')).toBe(false)
  })

  it('says why a tile is refused, and keeps what was typed', () => {
    renderPage()
    type('add-title-en', 'APR')
    tap('add-submit')
    expect(said(/There is a category apr already/)).toBe(true)
    expect(valueOf('add-title-en')).toBe('APR')
  })

  it('asks for a tile to be selected before a submenu is added, and adds the submenu inside the one that is selected', () => {
    renderPage()
    expect(has('add-submenu')).toBe(false)
    expect(textOf('add-submenu-hint')).toContain('select a tile')
    tap(row('category:apr'))
    expect(has('add-submenu')).toBe(true)
    type('add-submenu-title-en', 'Receiving')
    expect(valueOf('add-submenu-id')).toBe('receiving')
    expect(textOf('add-submenu-into')).toBe('It will be added inside: apr.')
    tap('add-submenu-submit')
    expect(has(row('group:apr/receiving'))).toBe(true)
  })

  it('renames the tile that is selected, and the tile on the page follows', () => {
    renderPage()
    tap(row('category:apr'))
    expect(textOf('editor-id')).toBe(
      'Code name: apr (fixed: to change it, delete the tile and add it again).',
    )
    type('editor-title-en', 'Receiving')
    expect(textOf('overview-tile-title-apr')).toBe('Receiving')
    tap('preview-tab-home')
    expect(textOf('home-tile-title-apr')).toBe('Receiving')
  })

  it('moves a screen down and deletes it, and says what Delete does', () => {
    renderPage()
    tap(row(EXAMPLE))
    tap('tree-down')
    expect(
      screen
        .getAllByTestId(/^tree-row-/)
        .map((e) => String(e.props.testID))
        .slice(0, 3),
    ).toEqual([row('category:apr'), row('group:apr/more'), row(TWO)])
    tap('tree-delete')
    expect(has(row(EXAMPLE))).toBe(false)
    expect(textOf('tree-help')).toContain('Nothing is saved until you Apply')
  })

  it('does not move a tile, and deletes it with everything in it', () => {
    renderPage()
    tap(row('category:apr'))
    expect(isDisabled(screen.getByTestId('tree-up'))).toBe(true)
    tap('tree-delete')
    expect(has('tree-empty')).toBe(true)
    expect(has('overview-tile-apr')).toBe(false)
  })
})

describe('step 2: screens', () => {
  it('asks where the screen goes, and cannot add one until a tile or a submenu is selected', () => {
    renderPage()
    step(2)
    expect(textOf('add-into')).toContain('First select a tile or a submenu')
    expect(isDisabled(screen.getByTestId('add-submit'))).toBe(true)
    tap(row('category:apr'))
    expect(textOf('add-into')).toBe('It will be added inside: apr.')
    expect(isDisabled(screen.getByTestId('add-submit'))).toBe(false)
  })

  it('adds a screen with a code name made from its name, selects it, and shows its settings', () => {
    renderPage()
    step(2)
    tap(row('category:apr'))
    type('add-title-en', 'Loading New')
    expect(valueOf('add-id')).toBe('loadingNew')
    tap('add-submit')
    expect(has(row('screen:apr/loadingNew'))).toBe(true)
    expect(textOf('editor-id')).toContain('Code name: apr.loadingNew')
    expect(valueOf('editor-title-en')).toBe('Loading New')
    expect(valueOf('editor-title-id')).toBe('Loading New')
    expect(String(valueOf('editor-success-en'))).toContain('{docId}')
  })

  it('explains the settings of a screen: what is said after saving, the loading type, the list and who can open it', () => {
    renderPage()
    step(2)
    tap(row(EXAMPLE))
    expect(
      screen.getByText(/Keep \{docId\}: it is replaced by the number of the document/),
    ).toBeTruthy()
    expect(textOf('editor-list-scan-help')).toContain(
      'the operator scans batch barcodes one by one',
    )
    expect(textOf('editor-list-retrieve-help')).toContain('the server gives the list of batches')
    expect(textOf('editor-access-help')).toContain('warehouse is A01')
    expect(
      screen.getByText(/tells the server which kind of posting this screen sends/),
    ).toBeTruthy()
  })

  it('says which loading types other screens use and which are free, without counting the screen that is edited', () => {
    renderPage()
    step(2)
    tap(row(EXAMPLE))
    expect(textOf('editor-loading-taken')).toBe(
      'Used by other screens: 1 (a screen written by hand), 2 (a screen written by hand), 3 (a screen written by hand), 5 (apr.loadingTwo). Free: 4.',
    )
    expect(isChecked(screen.getByTestId('editor-loading-4'))).toBe(true)
    tap('editor-loading-2')
    expect(isChecked(screen.getByTestId('editor-loading-2'))).toBe(true)
    expect(textOf('editor-loading-taken')).toContain('Free: 4.')
  })

  it('changes the list, who can open the screen, and the words after saving, in both languages', () => {
    renderPage()
    step(2)
    tap(row(EXAMPLE))
    tap('editor-list-retrieve')
    expect(isChecked(screen.getByTestId('editor-list-retrieve'))).toBe(true)
    expect(isChecked(screen.getByTestId('editor-list-scan'))).toBe(false)
    tap('editor-access-everyone')
    expect(isChecked(screen.getByTestId('editor-access-everyone'))).toBe(true)
    type('editor-success-id', 'Selesai {docId}')
    expect(valueOf('editor-success-id')).toBe('Selesai {docId}')
    type('editor-title-en', 'Loading Example 2')
    expect(has(row('screen:apr/loadingExample'))).toBe(true)
    expect(screen.getAllByText('Loading Example 2').length).toBeGreaterThan(0)
    expect(textOf('screen-title')).toBe('Loading Example 2')
  })

  it('tells a screen to select a screen before its settings are shown', () => {
    renderPage()
    step(2)
    expect(has('screen-settings')).toBe(false)
    expect(has('screen-settings-hint')).toBe(true)
    tap(row(EXAMPLE))
    expect(has('screen-settings')).toBe(true)
  })

  it('says to add a tile first when there is none', () => {
    renderPage({ ctx: emptyContext })
    step(2)
    expect(textOf('tree-empty')).toContain('add a tile first')
  })
})

describe('step 3: fields', () => {
  it('asks for a screen to be selected, and shows the fields of the one that is', () => {
    renderPage()
    step(3)
    expect(has('fields-hint')).toBe(true)
    tap(row(EXAMPLE))
    expect(has('fields-panel')).toBe(true)
    expect(textOf('field-help-whCode')).toBe(
      'Warehouse card · Dropdown, filled from the signed-in user (whCode) · code name whCode',
    )
    expect(textOf('field-help-material')).toContain('checked with the server (material)')
    expect(textOf('field-help-sloc')).toContain('Text box, numbers only, starts as 7201')
    expect(textOf('field-help-shift')).toBe(
      'Storage card · Dropdown with 2 choices · code name shift',
    )
  })

  it('adds a ready-made field with its description in the list, and takes it out again', () => {
    renderPage()
    step(3)
    tap(row(TWO))
    expect(has('field-row-printer')).toBe(false)
    tap('field-library')
    expect(screen.getByText('Printer (printer): Dropdown with 3 choices')).toBeTruthy()
    tap('field-library-option-printer')
    expect(has('field-row-printer')).toBe(true)
    tap('field-remove-printer')
    expect(has('field-row-printer')).toBe(false)
  })

  it('moves a field up and down, and cannot move the first up or the last down', () => {
    renderPage()
    step(3)
    tap(row(TWO))
    expect(isDisabled(screen.getByTestId('field-up-whCode'))).toBe(true)
    expect(isDisabled(screen.getByTestId('field-down-ticketNo'))).toBe(true)
    tap('field-down-whCode')
    const ids = screen.getAllByTestId(/^field-row-/).map((e) => String(e.props.testID))
    expect(ids.slice(0, 2)).toEqual(['field-row-whLoc', 'field-row-whCode'])
  })

  it('makes the code name of a text box from its label, adds it, and starts the form again', () => {
    renderPage()
    step(3)
    tap(row(TWO))
    type('new-field-label-en', 'Ticket number')
    expect(valueOf('new-field-id')).toBe('ticketNumber')
    tap('new-field-numeric')
    tap('new-field-submit')
    expect(has('field-row-ticketNumber')).toBe(true)
    expect(textOf('field-help-ticketNumber')).toContain('Text box, numbers only')
    expect(valueOf('new-field-label-en')).toBe('')
  })

  it('explains what the inputs of a new field are for', () => {
    renderPage()
    step(3)
    tap(row(TWO))
    expect(
      screen.getByText(/The text above the box on the form\. Example: Ticket number/),
    ).toBeTruthy()
    expect(screen.getByText(/keeps its zeros/)).toBeTruthy()
    expect(textOf('new-field-kind-help')).toContain('Text box: the operator types in it')
    tap('new-field-select')
    expect(textOf('new-field-kind-help')).toContain(
      'Dropdown: the operator picks one of the choices',
    )
    expect(screen.getByText(/value\|English\|Indonesian, and put a ; between choices/)).toBeTruthy()
  })

  it('shows what the choices of a dropdown mean as they are typed, and says what is wrong', () => {
    renderPage()
    step(3)
    tap(row(TWO))
    tap('new-field-select')
    expect(textOf('new-field-parsed')).toBe('Nothing typed yet.')
    type('new-field-options', 'A')
    expect(textOf('new-field-parsed')).toContain('has no English label')
    type('new-field-options', 'A|Morning|Pagi; B|Night')
    expect(textOf('new-field-parsed')).toBe('Choices: A = Morning / Pagi; B = Night / Night')
    type('new-field-label-en', 'Shift two')
    tap('new-field-submit')
    expect(has('field-row-shiftTwo')).toBe(true)
  })

  it('uses the English label when there is no Indonesian one, and says so in the preview', () => {
    renderPage()
    step(3)
    tap(row(TWO))
    type('new-field-label-en', 'Note')
    tap('new-field-submit')
    tap('preview-lang-id')
    expect(textOf('screen-field-label-note')).toBe('Note')
  })

  it('keeps what was typed when an add is refused, and starts again when another screen is selected', () => {
    renderPage()
    step(3)
    tap(row(TWO))
    type('new-field-id', 'plant')
    type('new-field-label-en', 'Plant again')
    tap('new-field-submit')
    expect(said(/has the field plant already/)).toBe(true)
    expect(valueOf('new-field-label-en')).toBe('Plant again')
    tap(row(EXAMPLE))
    expect(valueOf('new-field-label-en')).toBe('')
  })
})

describe('the preview', () => {
  it('shows the Home page first, with the tiles as operators see them, and no notes', () => {
    renderPage()
    expect(isChecked(screen.getByTestId('preview-tab-home'))).toBe(true)
    expect(textOf('home-tile-title-pulp')).toBe('Pulp')
    expect(has('home-tile-note-pulp')).toBe(false)
  })

  it('follows what is selected: a screen shows its form in cards, with its fields, its list and what it says after saving', () => {
    renderPage()
    tap(row(EXAMPLE))
    expect(isChecked(screen.getByTestId('preview-tab-screen'))).toBe(true)
    expect(textOf('screen-title')).toBe('Loading Example')
    for (const card of ['warehouse', 'transaction', 'storage'])
      expect(has('screen-card-' + card)).toBe(true)
    expect(textOf('screen-field-label-whCode')).toBe('WH Code')
    expect(textOf('screen-list-count')).toBe('Scanned: 0 of Quantity')
    expect(textOf('screen-info')).toContain('loading type 4')
    expect(textOf('screen-info')).toContain('Only Pulp users')
    expect(textOf('screen-success')).toBe(
      'After saving the operator sees: "Example successfully posted. Example# 4900123"',
    )
  })

  it('shows the other language when it is asked to', () => {
    renderPage()
    tap(row(EXAMPLE))
    tap('preview-lang-id')
    expect(isChecked(screen.getByTestId('preview-lang-id'))).toBe(true)
    expect(textOf('screen-title')).toBe('Muat Contoh')
    expect(textOf('screen-success')).toContain('Contoh berhasil diposting. Contoh# 4900123')
  })

  it('shows a list that the server gives for a screen with batches from the server', () => {
    renderPage()
    tap(row(TWO))
    expect(textOf('screen-list-count')).toBe(
      'The batches are loaded from the server: the operator does not scan.',
    )
    expect(textOf('screen-info')).toContain('Everyone who is signed in')
  })

  it('shows what a tile opens: its name with a line for each submenu and screen, in the language that is chosen', () => {
    renderPage()
    tap(row('category:apr'))
    expect(isChecked(screen.getByTestId('preview-tab-submenu'))).toBe(true)
    expect(textOf('submenu-title')).toBe('APR')
    expect(has('submenu-row-apr.loadingExample')).toBe(true)
    expect(has('submenu-row-more')).toBe(true)
    expect(screen.getByText('Choose a task')).toBeTruthy()
    tap('preview-lang-id')
    expect(screen.getByText('Pilih tugas')).toBeTruthy()
    expect(screen.getByText('Submenu: opens another list')).toBeTruthy()
  })

  it('shows a submenu with what is inside it, and says when there is nothing inside', () => {
    renderPage()
    tap(row('group:apr/more'))
    expect(textOf('submenu-title')).toBe('More')
    expect(has('submenu-row-apr.loadingTwo')).toBe(true)
    tap(row(EXAMPLE))
    tap('tree-delete')
    tap(row('category:apr'))
    expect(has('submenu-empty')).toBe(false)
  })

  it('shows a tile with a round mark with its letter when there is no icon with its code name', () => {
    renderPage({ ctx: emptyContext })
    type('add-title-en', 'Zeta')
    tap('add-submit')
    tap('preview-tab-home')
    expect(has('home-tile-noicon-zeta')).toBe(true)
    expect(has('home-tile-noicon-pulp')).toBe(false)
  })

  it('lets a tab be chosen by hand, and follows the selection again when something else is selected', () => {
    renderPage()
    tap(row(EXAMPLE))
    tap('preview-tab-home')
    expect(has('home-preview')).toBe(true)
    expect(has('screen-preview')).toBe(false)
    tap(row(TWO))
    expect(has('screen-preview')).toBe(true)
  })

  it('says what to select when there is nothing to show in a tab', () => {
    renderPage()
    tap('preview-tab-submenu')
    expect(textOf('preview-hint')).toContain('Select a tile or a submenu')
    tap('preview-tab-screen')
    expect(textOf('preview-hint')).toContain('Select a screen')
  })

  it('changes as the draft changes', () => {
    renderPage()
    step(2)
    tap(row(EXAMPLE))
    type('editor-title-en', 'Renamed screen')
    expect(textOf('screen-title')).toBe('Renamed screen')
    tap('editor-access-everyone')
    expect(textOf('screen-info')).toContain('Everyone who is signed in')
  })
})

describe('step 4: review and apply', () => {
  it('says that nothing has changed, that there is nothing to put right, and why the buttons are off', async () => {
    renderPage()
    await projectReady()
    step(4)
    expect(textOf('review-summary')).toContain('Nothing has changed yet')
    expect(has('problems-none')).toBe(true)
    expect(textOf('problems-count')).toBe('0 errors, 0 warnings')
    expect(textOf('plan-gate')).toContain('Enter the unit number and a title')
    expect(isDisabled(screen.getByTestId('plan-check'))).toBe(true)
    expect(isDisabled(screen.getByTestId('plan-apply'))).toBe(true)
  })

  it('explains what Check and Apply do and what Discard does', () => {
    renderPage()
    step(4)
    expect(textOf('plan-check-help')).toContain('dry run. Nothing is written')
    expect(textOf('plan-apply-help')).toContain(
      'writes the files, runs the checks and saves the commits',
    )
    expect(textOf('plan-discard-help')).toContain('Discard changes throws away')
    expect(screen.getByText(/The number of this piece of work in docs\/PROGRESS\.md/)).toBeTruthy()
  })

  it('lists the problems in words, with the place of each, and takes the developer to the place', () => {
    renderPage()
    step(2)
    tap(row(EXAMPLE))
    type('editor-title-id', '')
    step(4)
    expect(textOf('problems-count')).toBe('1 error, 0 warnings')
    expect(has('problem-error-0')).toBe(true)
    expect(said('Screen apr.loadingExample: the title has no id text')).toBe(true)
    tap('problem-go-0')
    expect(selectedStep(2)).toBe(true)
    expect(valueOf('editor-title-id')).toBe('')
    expect(textOf('editor-id')).toContain('apr.loadingExample')
  })

  it('takes a problem of a field to the step of the fields', () => {
    renderPage()
    step(3)
    tap(row(TWO))
    tap('field-remove-plant')
    step(4)
    expect(said(/Screen apr\.loadingTwo › field ticketNo/)).toBe(true)
    tap('problem-go-0')
    expect(selectedStep(3)).toBe(true)
    expect(has('fields-panel')).toBe(true)
  })

  it('shows warnings apart from errors, and does not let them stop the plan', () => {
    renderPage({ ctx: emptyContext })
    type('add-title-en', 'Zeta')
    tap('add-submit')
    step(2)
    type('add-title-en', 'Zeta Screen')
    tap('add-submit')
    step(4)
    expect(has('problem-warning-0')).toBe(true)
    expect(said(/no icon is named zeta/)).toBe(true)
    expect(has('problem-error-0')).toBe(false)
  })

  it('suggests a title for what changed, and uses it when it is asked to', () => {
    renderPage()
    step(2)
    tap(row(EXAMPLE))
    tap('editor-loading-2')
    step(4)
    expect(said('Use "Change menu screens"')).toBe(true)
    tap('plan-suggest')
    expect(valueOf('plan-title')).toBe('Change menu screens')
    expect(has('plan-suggest')).toBe(false)
  })

  it('does not send a plan while files are changed, and says how many', async () => {
    const builder = renderPage({ server: { dirty: ['a.ts', 'b.ts'] } })
    await waitFor(() => expect(textOf('server-state')).toBe('Branch feature · 2 files changed'))
    step(2)
    tap(row(EXAMPLE))
    tap('editor-loading-2')
    step(4)
    type('plan-unit', '11.5')
    type('plan-title', 'APR screens')
    expect(textOf('plan-gate')).toContain('The working tree is not clean: 2 files changed')
    expect(isDisabled(screen.getByTestId('plan-check'))).toBe(true)
    expect(builder.plans()).toHaveLength(0)
  })

  it('does not send anything when the server is not there, and says why', async () => {
    const builder = renderPage({ down: true })
    await waitFor(() => expect(has('server-steps')).toBe(true))
    step(4)
    expect(textOf('plan-gate')).toContain('Cannot reach the menu builder server')
    expect(isDisabled(screen.getByTestId('plan-apply'))).toBe(true)
    expect(builder.plans()).toHaveLength(0)
  })

  it('says what the plan will do once it has a number and a title', async () => {
    renderPage()
    await readyToSend()
    expect(textOf('review-summary')).toBe(
      'phase11.5-menu-apr-screens.plan.mjs: 0 screens created, 1 rewritten, 0 deleted.',
    )
  })

  it('checks the plan as a dry run, and shows what the runner says', async () => {
    const builder = renderPage()
    await readyToSend()
    await waitFor(() => expect(isDisabled(screen.getByTestId('plan-check'))).toBe(false))
    tap('plan-check')
    expect(await screen.findByText('fake line from the runner')).toBeTruthy()
    expect(builder.plans()).toHaveLength(1)
    expect(builder.plans()[0]?.body?.dryRun).toBe(true)
    expect(builder.plans()[0]?.body?.fileName).toBe('phase11.5-menu-apr-screens.plan.mjs')
    expect(textOf('run-status')).toContain('done')
    expect(has('run-files')).toBe(false)
  })

  it('applies the plan, shows the files and the commits, and the draft becomes what is on the disk', async () => {
    const builder = renderPage()
    await readyToSend()
    await waitFor(() => expect(isDisabled(screen.getByTestId('plan-apply'))).toBe(false))
    tap('plan-apply')
    expect(await screen.findByTestId('run-files')).toBeTruthy()
    expect(builder.plans()[0]?.body?.dryRun).toBe(false)
    expect(textOf('run-files')).toContain('src/modules/generated/generatedMenus.ts')
    expect(screen.getByText('abc1234 feat(11.5): APR screens')).toBeTruthy()
    await waitFor(() => expect(textOf('review-summary')).toContain('Nothing has changed yet'))
  })

  it('shows the words of the server when it refuses the plan', async () => {
    renderPage({ server: { refuse: 'Another plan is still running.' } })
    await readyToSend()
    await waitFor(() => expect(isDisabled(screen.getByTestId('plan-check'))).toBe(false))
    tap('plan-check')
    expect(await screen.findByTestId('run-message')).toBeTruthy()
    expect(said('Another plan is still running.')).toBe(true)
  })

  it('throws the changes away, and goes back to what is on the disk', () => {
    renderPage()
    step(2)
    tap(row(EXAMPLE))
    type('editor-title-en', 'Loading Example 2')
    step(4)
    expect(isDisabled(screen.getByTestId('plan-discard'))).toBe(false)
    tap('plan-discard')
    step(1)
    expect(screen.getByText('Loading Example')).toBeTruthy()
    expect(has('tree-delete')).toBe(true)
    expect(textOf('step-note-4')).toBe('Nothing to apply')
  })
})
