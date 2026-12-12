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
      handwrittenItems: {
        pulp: [
          { id: 'loadingIwi', title: t('Loading IWI'), kind: 'form' },
          { id: 'loadingLcrBreakbulk', title: t('Loading LCR Breakbulk'), kind: 'form' },
          { id: 'loadingLcrContainer', title: t('Loading LCR Container'), kind: 'form' },
        ],
      },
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
const has = (testID: string): boolean => screen.queryByTestId(testID) !== null
const said = (words: string | RegExp): boolean => screen.queryByText(words) !== null
const idsOf = (pattern: RegExp): string[] => {
  try {
    return screen.getAllByTestId(pattern).map((element) => String(element.props.testID))
  } catch {
    return []
  }
}
const crumbs = (): string[] => idsOf(/^crumb-label-/).map((id) => textOf(id))
const tiles = (): string[] => idsOf(/^tile-(?!title-|note-|noicon-|plus$|grid$)/)
const items = (): string[] => idsOf(/^item-(?!title-|sub-|earlier-|later-|delete-|plus$|grid$)/)
const formFields = (): string[] =>
  idsOf(/^field-(?!label-|inspector$|details$|earlier$|later$|remove$|close$)/).map((id) =>
    id.replace('field-', ''),
  )
const projectReady = () =>
  waitFor(() => expect(textOf('server-state')).toBe('Branch feature · 0 files changed'))

// A change that makes the draft different from the disk, and a unit and a title, so that a plan can be made.
async function readyToSend() {
  await projectReady()
  tap('tile-apr')
  tap('item-apr.loadingExample')
  tap('editor-loading-2')
  tap('save-button')
  type('plan-unit', '11.5')
  type('plan-title', 'APR screens')
}
// Home, the tile APR, and the form Loading Example.
const openExample = () => {
  tap('tile-apr')
  tap('item-apr.loadingExample')
}

describe('the menu builder page: the first look', () => {
  it('says what it is for, and starts on Home with every tile and a dotted tile that adds one', () => {
    renderPage()
    expect(textOf('page-purpose')).toContain('open a tile, then a submenu, then change its fields')
    expect(crumbs()).toEqual(['Home'])
    expect(textOf('view-hint')).toContain(
      'Tap a tile to open it, or the dotted tile to add a new one',
    )
    expect(tiles()).toEqual(['tile-pulp', 'tile-apr', 'tile-aprSmg', 'tile-apy'])
    expect(has('tile-plus')).toBe(true)
    expect(said('Review and save')).toBe(true)
  })

  it('says what each tile is: written by hand, built here, or not available yet', () => {
    renderPage()
    expect(textOf('tile-note-pulp')).toBe('Written by hand · tap to look')
    expect(textOf('tile-note-apr')).toBe('Built here · tap to open')
    expect(textOf('tile-note-aprSmg')).toBe('Not available yet · tap to build it')
    expect(textOf('tile-title-aprSmg')).toBe('APR SMG')
  })

  it('is off outside the web build in development, and says why', () => {
    renderPage({ enabled: false })
    expect(has('menu-builder-off')).toBe(true)
    expect(has('breadcrumbs')).toBe(false)
  })

  it('says why it cannot start when the generated menu is not as the builder writes it', () => {
    renderPage({
      ctx: { ok: false, error: 'The generated menu has apr / gone with the screen apr.gone.' },
    })
    expect(has('load-error')).toBe(true)
    expect(said(/apr\.gone/)).toBe(true)
    expect(has('breadcrumbs')).toBe(false)
  })

  it('draws the settings under the cards on a narrow window, and beside them on a wide one, and only where there are settings', () => {
    renderPage()
    tap('tile-apr')
    expect(has('layout-narrow')).toBe(true)
    expect(has('inspector-scroll')).toBe(false)
    expect(has('inspector')).toBe(true)
  })

  it('draws the settings in a column of their own on a wide window', () => {
    renderPage({ wide: true })
    expect(has('layout-narrow')).toBe(true)
    tap('tile-apr')
    expect(has('layout-wide')).toBe(true)
    expect(has('inspector-scroll')).toBe(true)
  })
})

describe('the menu builder page: the server', () => {
  it('says in one line that it is connected, with the branch and how many files are changed', async () => {
    renderPage()
    await projectReady()
    expect(said('● Connected to the builder server')).toBe(true)
    expect(has('server-warning-0')).toBe(false)
  })

  it('says that the server is not running and that the design still works, and shows how to start it when asked', async () => {
    renderPage({ down: true })
    await waitFor(() => expect(has('server-down')).toBe(true))
    expect(textOf('server-down')).toContain('You can still design here')
    expect(has('server-steps')).toBe(false)
    tap('server-help-toggle')
    expect(textOf('server-command')).toBe('npm run builder')
    expect(said(/Open a second terminal in the project folder/)).toBe(true)
    expect(textOf('server-error')).toContain('Cannot reach the menu builder server')
    tap('server-help-toggle')
    expect(has('server-steps')).toBe(false)
  })

  it('warns about main and about files that are changed, before anyone presses Apply', async () => {
    renderPage({ server: { branch: 'main', dirty: ['a.ts', 'b.ts'] } })
    await waitFor(() => expect(textOf('server-state')).toBe('Branch main · 2 files changed'))
    expect(said(/You are on main/)).toBe(true)
    expect(said(/2 files have changes that are not committed/)).toBe(true)
  })

  it('looks at the server again when Look again is pressed', async () => {
    const builder = renderPage()
    await projectReady()
    const before = builder.looks().length
    tap('server-refresh')
    await waitFor(() => expect(builder.looks().length).toBeGreaterThan(before))
  })
})

describe('Home: the tiles and the dotted tile', () => {
  it('looks inside a tile that is written by hand, and cannot change it', () => {
    renderPage()
    tap('tile-pulp')
    expect(crumbs()).toEqual(['Home', 'Pulp'])
    expect(textOf('view-hint')).toContain('written by hand')
    expect(idsOf(/^hw-item-(?!title-|note-)/)).toEqual([
      'hw-item-loadingIwi',
      'hw-item-loadingLcrBreakbulk',
      'hw-item-loadingLcrContainer',
    ])
    expect(textOf('hw-item-title-loadingIwi')).toBe('Loading IWI')
    expect(textOf('hw-item-note-loadingIwi')).toBe('Submenu · written by hand')
    expect(has('item-plus')).toBe(false)
    expect(has('inspector')).toBe(false)
  })

  it('opens a tile that was built here, with its submenus and a dotted tile that adds one', () => {
    renderPage()
    tap('tile-apr')
    expect(crumbs()).toEqual(['Home', 'APR'])
    expect(items()).toEqual(['item-apr.loadingExample', 'item-more'])
    expect(has('item-plus')).toBe(true)
    expect(textOf('view-hint')).toContain(
      'Tap a submenu to open its form, or the dotted tile to add a submenu',
    )
  })

  it('builds a tile that says not available yet when it is tapped: the tile is taken over, and opens empty with its dotted tile', () => {
    renderPage()
    tap('tile-aprSmg')
    expect(crumbs()).toEqual(['Home', 'APR SMG'])
    expect(items()).toEqual([])
    expect(has('item-plus')).toBe(true)
    expect(valueOf('editor-title-en')).toBe('APR SMG')
    expect(said('Review and save (1)')).toBe(true)
    tap('crumb-0')
    expect(textOf('tile-note-aprSmg')).toBe('Built here · tap to open')
  })

  it('shows the form that adds a tile when the dotted tile is pressed, in place of the tiles, and goes back when it is cancelled', () => {
    renderPage()
    tap('tile-plus')
    expect(has('add-panel')).toBe(true)
    expect(has('tile-grid')).toBe(false)
    expect(textOf('view-hint')).toContain('Name the new tile')
    expect(textOf('add-into')).toBe('It will be added to the Home page.')
    tap('add-cancel')
    expect(has('tile-grid')).toBe(true)
    expect(has('add-panel')).toBe(false)
  })

  it('makes the code name from the English name as it is typed, adds the tile, and opens it empty', () => {
    renderPage()
    tap('tile-plus')
    type('add-title-en', 'Bin To Bin')
    expect(valueOf('add-id')).toBe('binToBin')
    tap('add-submit')
    expect(crumbs()).toEqual(['Home', 'Bin To Bin'])
    expect(has('item-plus')).toBe(true)
    expect(valueOf('editor-title-id')).toBe('Bin To Bin')
  })

  it('keeps the Indonesian name when there is one', () => {
    renderPage()
    tap('tile-plus')
    type('add-title-en', 'Receiving')
    type('add-title-id', 'Penerimaan')
    tap('add-submit')
    expect(valueOf('editor-title-id')).toBe('Penerimaan')
  })

  it('says why a tile is refused, and keeps the form and what was typed', () => {
    renderPage()
    tap('tile-plus')
    type('add-title-en', 'APR')
    tap('add-submit')
    expect(said(/There is a category apr already/)).toBe(true)
    expect(has('add-panel')).toBe(true)
    expect(valueOf('add-title-en')).toBe('APR')
  })

  it('offers the icons that exist for tiles: the ones of tiles that say not available yet first, and not the ones drawn for screens', () => {
    renderPage()
    tap('tile-plus')
    expect(idsOf(/^add-icon-/).filter((id) => id !== 'add-icons-help')).toEqual([
      'add-icon-aprSmg',
      'add-icon-apy',
      'add-icon-binToBin',
      'add-icon-ihp',
      'add-icon-scan',
      'add-icon-truck',
      'add-icon-user',
    ])
  })

  it('takes the code name of an icon that is picked, keeps one that is typed, and goes back to the one that is made when that is asked', () => {
    renderPage({ ctx: emptyContext })
    tap('tile-plus')
    type('add-title-en', 'Inbound')
    tap('add-icon-ihp')
    expect(valueOf('add-id')).toBe('ihp')
    type('add-id', 'inboundTile')
    type('add-title-en', 'Inbound goods')
    expect(valueOf('add-id')).toBe('inboundTile')
    tap('add-id-auto')
    expect(valueOf('add-id')).toBe('inboundGoods')
    expect(has('add-id-auto')).toBe(false)
  })

  it('shows a tile that has no icon of that name with the first letter of its name', () => {
    renderPage()
    tap('tile-plus')
    type('add-title-en', 'Zeta')
    tap('add-submit')
    tap('crumb-0')
    expect(has('tile-noicon-zeta')).toBe(true)
    expect(has('tile-noicon-pulp')).toBe(false)
  })
})

describe('a tile: the submenus and the dotted tile', () => {
  it('shows each entry as a card with what it is and how big it is', () => {
    renderPage()
    tap('tile-apr')
    expect(textOf('item-title-apr.loadingExample')).toBe('Loading Example')
    expect(textOf('item-sub-apr.loadingExample')).toBe('Submenu · 9 fields · loading type 4')
    expect(textOf('item-sub-more')).toBe('Folder · 1 item')
  })

  it('opens a submenu to its form, and a folder to its own list, and shows the way from Home', () => {
    renderPage()
    tap('tile-apr')
    tap('item-more')
    expect(crumbs()).toEqual(['Home', 'APR', 'More'])
    expect(items()).toEqual(['item-apr.loadingTwo'])
    expect(textOf('view-hint')).toContain('This folder opens another list')
    tap('item-apr.loadingTwo')
    expect(crumbs()).toEqual(['Home', 'APR', 'More', 'Loading Two'])
    expect(has('form-canvas')).toBe(true)
  })

  it('goes back to any step of the way when it is pressed', () => {
    renderPage()
    tap('tile-apr')
    tap('item-more')
    tap('item-apr.loadingTwo')
    tap('crumb-2')
    expect(crumbs()).toEqual(['Home', 'APR', 'More'])
    tap('crumb-1')
    expect(crumbs()).toEqual(['Home', 'APR'])
    tap('crumb-0')
    expect(crumbs()).toEqual(['Home'])
    expect(has('tile-grid')).toBe(true)
  })

  it('adds a submenu from the dotted tile: its form opens, with the usual fields of a loading', () => {
    renderPage()
    tap('tile-apr')
    tap('item-plus')
    expect(textOf('view-hint')).toContain('Name the new submenu')
    expect(textOf('add-into')).toBe('It will be added inside: apr.')
    expect(isChecked(screen.getByTestId('add-kind-screen'))).toBe(true)
    type('add-title-en', 'Loading New')
    expect(valueOf('add-id')).toBe('loadingNew')
    tap('add-submit')
    expect(crumbs()).toEqual(['Home', 'APR', 'Loading New'])
    expect(formFields()).toEqual([
      'whCode',
      'whLoc',
      'plant',
      'sloc',
      'transId',
      'quantity',
      'material',
      'specialGrade',
    ])
  })

  it('hides the settings of the tile while something is being added, and brings them back when it is cancelled', () => {
    renderPage()
    tap('tile-apr')
    expect(has('inspector')).toBe(true)
    tap('item-plus')
    expect(has('inspector')).toBe(false)
    expect(has('item-grid')).toBe(false)
    tap('add-cancel')
    expect(has('inspector')).toBe(true)
    expect(has('item-grid')).toBe(true)
  })

  it('adds a folder from the dotted tile when A folder is chosen, and opens it empty', () => {
    renderPage()
    tap('tile-apr')
    tap('item-plus')
    tap('add-kind-group')
    expect(textOf('view-hint')).toContain('opens another list of submenus')
    type('add-title-en', 'Receiving')
    tap('add-submit')
    expect(crumbs()).toEqual(['Home', 'APR', 'Receiving'])
    expect(items()).toEqual([])
    expect(has('item-plus')).toBe(true)
  })

  it('puts an entry earlier or later, and cannot put the first earlier or the last later', () => {
    renderPage()
    tap('tile-apr')
    expect(isDisabled(screen.getByTestId('item-earlier-apr.loadingExample'))).toBe(true)
    expect(isDisabled(screen.getByTestId('item-later-more'))).toBe(true)
    tap('item-later-apr.loadingExample')
    expect(items()).toEqual(['item-more', 'item-apr.loadingExample'])
    expect(crumbs()).toEqual(['Home', 'APR'])
    tap('item-earlier-apr.loadingExample')
    expect(items()).toEqual(['item-apr.loadingExample', 'item-more'])
  })

  it('deletes an entry from its card and stays in the tile', () => {
    renderPage()
    tap('tile-apr')
    tap('item-delete-more')
    expect(items()).toEqual(['item-apr.loadingExample'])
    expect(crumbs()).toEqual(['Home', 'APR'])
  })

  it('renames the tile in its settings, and the way from Home and the tile on Home follow', () => {
    renderPage()
    tap('tile-apr')
    expect(textOf('editor-id')).toBe(
      'Code name: apr (fixed: to change it, delete the tile and add it again).',
    )
    type('editor-title-en', 'Receiving')
    expect(crumbs()).toEqual(['Home', 'Receiving'])
    tap('crumb-0')
    expect(textOf('tile-title-apr')).toBe('Receiving')
  })

  it('says which icon a tile shows, or that it shows its first letter until an icon is drawn', () => {
    renderPage()
    tap('tile-apr')
    expect(textOf('tile-icon-help')).toBe('The tile shows the icon named apr.')
    tap('crumb-0')
    tap('tile-plus')
    type('add-title-en', 'Zeta')
    tap('add-submit')
    expect(textOf('tile-icon-help')).toContain('There is no icon named zeta yet')
  })

  it('deletes the tile from its settings and goes back to Home, where it is gone', () => {
    renderPage()
    tap('tile-apr')
    expect(textOf('delete-help')).toContain('Nothing is saved until you press Review and save')
    tap('delete-node')
    expect(crumbs()).toEqual(['Home'])
    expect(has('tile-apr')).toBe(false)
    expect(said('Review and save (4)')).toBe(true)
  })

  it('shows the names in Indonesian when that is chosen, on every place', () => {
    renderPage()
    tap('lang-id')
    expect(isChecked(screen.getByTestId('lang-id'))).toBe(true)
    tap('tile-apr')
    expect(textOf('item-title-apr.loadingExample')).toBe('Muat Contoh')
    expect(textOf('item-title-more')).toBe('Lainnya')
    tap('item-more')
    expect(crumbs()).toEqual(['Home', 'APR', 'Lainnya'])
  })
})

describe('a form: the fields', () => {
  it('draws the form as the operator sees it: its name, its cards, its fields, its list, what it posts and what is said after saving', () => {
    renderPage()
    openExample()
    expect(textOf('form-title')).toBe('Loading Example')
    for (const card of ['warehouse', 'transaction', 'storage'])
      expect(has('form-card-' + card)).toBe(true)
    expect(textOf('field-label-whCode')).toBe('WH Code')
    expect(textOf('field-label-shift')).toBe("Operator's shift")
    expect(textOf('form-list-count')).toBe('Scanned: 0 of Quantity')
    expect(textOf('form-facts')).toContain('loading type 4')
    expect(textOf('form-facts')).toContain('Only Pulp users')
    expect(textOf('form-success')).toBe(
      'After saving the operator sees: "Example successfully posted. Example# 4900123"',
    )
    expect(textOf('view-hint')).toContain(
      'Tap a field to change it, or the dotted box to add a field',
    )
  })

  it('draws the list that the server gives for a form with batches from the server', () => {
    renderPage()
    tap('tile-apr')
    tap('item-more')
    tap('item-apr.loadingTwo')
    expect(textOf('form-list-count')).toBe(
      'The batches are loaded from the server: the operator does not scan.',
    )
    expect(textOf('form-facts')).toContain('Everyone who is logged in')
  })

  it('draws the names and the text after saving in Indonesian when that is chosen', () => {
    renderPage()
    openExample()
    tap('lang-id')
    expect(textOf('form-title')).toBe('Muat Contoh')
    expect(textOf('field-label-whLoc')).toBe('Lokasi WH')
    expect(textOf('form-success')).toContain('Contoh berhasil diposting. Contoh# 4900123')
  })

  it('shows the settings of a field that is tapped, and closes them', () => {
    renderPage()
    openExample()
    expect(has('field-inspector')).toBe(false)
    tap('field-material')
    expect(has('field-inspector')).toBe(true)
    expect(textOf('field-details')).toBe(
      'Transaction card · Text box, checked with the server (material) · code name material',
    )
    tap('field-close')
    expect(has('field-inspector')).toBe(false)
  })

  it('does not keep a picked field when another form is opened, even if that form has a field with the same name', () => {
    renderPage()
    openExample()
    tap('field-whCode')
    expect(has('field-inspector')).toBe(true)
    tap('crumb-1')
    tap('item-more')
    tap('item-apr.loadingTwo')
    expect(has('field-whCode')).toBe(true)
    expect(has('field-inspector')).toBe(false)
  })

  it('puts a field earlier or later, and cannot put the first earlier or the last later', () => {
    renderPage()
    openExample()
    tap('field-whCode')
    expect(isDisabled(screen.getByTestId('field-earlier'))).toBe(true)
    tap('field-later')
    expect(formFields().slice(0, 2)).toEqual(['whLoc', 'whCode'])
    tap('field-shift')
    expect(isDisabled(screen.getByTestId('field-later'))).toBe(true)
  })

  it('removes a field and closes its settings', () => {
    renderPage()
    openExample()
    tap('field-plant')
    tap('field-remove')
    expect(has('field-plant')).toBe(false)
    expect(has('field-inspector')).toBe(false)
  })

  it('shows the dotted bar that adds a field, and the form that adds one in place of the form, and goes back when it is cancelled', () => {
    renderPage()
    openExample()
    tap('form-add-field')
    expect(has('add-field-panel')).toBe(true)
    expect(has('form-canvas')).toBe(false)
    expect(has('inspector')).toBe(false)
    expect(textOf('view-hint')).toContain('ready-made field')
    tap('add-field-cancel')
    expect(has('form-canvas')).toBe(true)
  })

  it('adds a ready-made field with its description in the list, and the form shows it', () => {
    renderPage()
    tap('tile-apr')
    tap('item-more')
    tap('item-apr.loadingTwo')
    tap('form-add-field')
    tap('field-library')
    expect(said('Printer (printer): Dropdown with 3 choices')).toBe(true)
    tap('field-library-option-printer')
    expect(has('form-canvas')).toBe(true)
    expect(formFields()).toContain('printer')
  })

  it('makes the code name of a text box from its label, adds it, and shows it in the form', () => {
    renderPage()
    tap('tile-apr')
    tap('item-more')
    tap('item-apr.loadingTwo')
    tap('form-add-field')
    type('new-field-label-en', 'Seal number')
    expect(valueOf('new-field-id')).toBe('sealNumber')
    tap('new-field-numeric')
    tap('new-field-submit')
    expect(has('form-canvas')).toBe(true)
    expect(textOf('field-label-sealNumber')).toBe('Seal number')
    tap('field-sealNumber')
    expect(textOf('field-details')).toContain('Text box, numbers only')
  })

  it('explains the inputs of a new field, and shows what the choices of a dropdown mean as they are typed', () => {
    renderPage()
    openExample()
    tap('form-add-field')
    expect(said(/The text above the box on the form\. Example: Ticket number/)).toBe(true)
    expect(textOf('new-field-kind-help')).toContain('Text box: the operator types in it')
    tap('new-field-select')
    expect(textOf('new-field-kind-help')).toContain(
      'Dropdown: the operator picks one of the choices',
    )
    expect(textOf('new-field-parsed')).toBe('Nothing typed yet.')
    type('new-field-options', 'A')
    expect(textOf('new-field-parsed')).toContain('has no English label')
    type('new-field-options', 'A|Morning|Pagi; B|Night')
    expect(textOf('new-field-parsed')).toBe('Choices: A = Morning / Pagi; B = Night / Night')
    type('new-field-label-en', 'Shift two')
    tap('new-field-submit')
    expect(has('form-canvas')).toBe(true)
    expect(formFields()).toContain('shiftTwo')
  })

  it('says why a field is refused, and keeps the form and what was typed', () => {
    renderPage()
    openExample()
    tap('form-add-field')
    type('new-field-label-en', 'Plant again')
    type('new-field-id', 'plant')
    tap('new-field-submit')
    expect(said(/has the field plant already/)).toBe(true)
    expect(has('add-field-panel')).toBe(true)
    expect(valueOf('new-field-label-en')).toBe('Plant again')
  })
})

describe('a form: its settings', () => {
  it('explains what is said after saving, the loading type, the list and who can open it', () => {
    renderPage()
    openExample()
    expect(said(/Keep \{docId\}: it is replaced by the number of the document/)).toBe(true)
    expect(textOf('editor-list-scan-help')).toContain(
      'the operator scans batch barcodes one by one',
    )
    expect(textOf('editor-list-retrieve-help')).toContain('the server gives the list of batches')
    expect(textOf('editor-access-help')).toContain('warehouse is A01')
  })

  it('says which loading types other forms use and which are free, without counting the form that is edited', () => {
    renderPage()
    openExample()
    expect(textOf('editor-loading-taken')).toBe(
      'Used by other screens: 1 (a screen written by hand), 2 (a screen written by hand), 3 (a screen written by hand), 5 (apr.loadingTwo). Free: 4.',
    )
    expect(isChecked(screen.getByTestId('editor-loading-4'))).toBe(true)
    tap('editor-loading-2')
    expect(isChecked(screen.getByTestId('editor-loading-2'))).toBe(true)
    expect(textOf('form-facts')).toContain('loading type 2')
  })

  it('changes the list, who can open the form, and the words after saving, and the form follows', () => {
    renderPage()
    openExample()
    tap('editor-list-retrieve')
    expect(textOf('form-list-count')).toContain('loaded from the server')
    tap('editor-access-everyone')
    expect(textOf('form-facts')).toContain('Everyone who is logged in')
    type('editor-success-en', 'Done {docId}')
    expect(textOf('form-success')).toBe('After saving the operator sees: "Done 4900123"')
  })

  it('renames the form, and the way from Home follows', () => {
    renderPage()
    openExample()
    type('editor-title-en', 'Loading Example 2')
    expect(crumbs()).toEqual(['Home', 'APR', 'Loading Example 2'])
    expect(textOf('form-title')).toBe('Loading Example 2')
  })

  it('deletes the submenu from its settings and goes back to its tile, where it is gone', () => {
    renderPage()
    openExample()
    tap('delete-node')
    expect(crumbs()).toEqual(['Home', 'APR'])
    expect(items()).toEqual(['item-more'])
  })
})

describe('review and save', () => {
  it('goes to the review from the button, with the way from Home, and says that nothing has changed', async () => {
    renderPage()
    await projectReady()
    tap('save-button')
    expect(crumbs()).toEqual(['Home', 'Review and save'])
    expect(textOf('review-summary')).toContain('Nothing has changed yet')
    expect(has('problems-none')).toBe(true)
    expect(textOf('problems-count')).toBe('0 errors, 0 warnings')
    expect(textOf('plan-gate')).toContain('Enter the unit number and a title')
    expect(isDisabled(screen.getByTestId('plan-check'))).toBe(true)
    expect(isDisabled(screen.getByTestId('plan-apply'))).toBe(true)
    expect(has('inspector')).toBe(false)
  })

  it('goes back to Home from the way on top', () => {
    renderPage()
    tap('save-button')
    tap('crumb-0')
    expect(has('tile-grid')).toBe(true)
    expect(has('review-view')).toBe(false)
  })

  it('explains what Check, Apply and Discard do', () => {
    renderPage()
    tap('save-button')
    expect(textOf('plan-check-help')).toContain('dry run. Nothing is written')
    expect(textOf('plan-apply-help')).toContain(
      'writes the files, runs the checks and saves the commits',
    )
    expect(textOf('plan-discard-help')).toContain('Discard changes throws away')
    expect(said(/The number of this piece of work in docs\/PROGRESS\.md/)).toBe(true)
  })

  it('lists a problem in the words of the page, and takes the developer to the place of the problem', () => {
    renderPage()
    openExample()
    type('editor-title-id', '')
    tap('save-button')
    expect(textOf('problems-count')).toBe('1 error, 0 warnings')
    expect(said('Submenu apr.loadingExample: the title has no id text')).toBe(true)
    tap('problem-go-0')
    expect(crumbs()).toEqual(['Home', 'APR', 'Loading Example'])
    expect(valueOf('editor-title-id')).toBe('')
    expect(has('review-view')).toBe(false)
  })

  it('shows a warning apart from an error, and a warning does not stop the plan', () => {
    renderPage({ ctx: emptyContext })
    tap('tile-plus')
    type('add-title-en', 'Zeta')
    tap('add-submit')
    tap('item-plus')
    type('add-title-en', 'Zeta Form')
    tap('add-submit')
    tap('save-button')
    expect(has('problem-warning-0')).toBe(true)
    expect(said(/no icon is named zeta/)).toBe(true)
    expect(has('problem-error-0')).toBe(false)
  })

  it('suggests a title for what changed, and uses it when asked', () => {
    renderPage()
    openExample()
    tap('editor-loading-2')
    tap('save-button')
    expect(said('Use "Change menu screens"')).toBe(true)
    tap('plan-suggest')
    expect(valueOf('plan-title')).toBe('Change menu screens')
    expect(has('plan-suggest')).toBe(false)
  })

  it('does not send a plan while files are changed, and says how many', async () => {
    const builder = renderPage({ server: { dirty: ['a.ts', 'b.ts'] } })
    await waitFor(() => expect(textOf('server-state')).toBe('Branch feature · 2 files changed'))
    openExample()
    tap('editor-loading-2')
    tap('save-button')
    type('plan-unit', '11.5')
    type('plan-title', 'APR screens')
    expect(textOf('plan-gate')).toContain('The working tree is not clean: 2 files changed')
    expect(isDisabled(screen.getByTestId('plan-check'))).toBe(true)
    expect(builder.plans()).toHaveLength(0)
  })

  it('does not send anything when the server is not there, and says why', async () => {
    const builder = renderPage({ down: true })
    await waitFor(() => expect(has('server-down')).toBe(true))
    tap('save-button')
    expect(textOf('plan-gate')).toContain('Cannot reach the menu builder server')
    expect(isDisabled(screen.getByTestId('plan-apply'))).toBe(true)
    expect(builder.plans()).toHaveLength(0)
  })

  it('says what the plan will do once it has a number and a title', async () => {
    renderPage()
    await readyToSend()
    expect(textOf('review-summary')).toBe(
      'phase11.5-menu-apr-screens.plan.mjs: 0 submenus created, 1 rewritten, 0 deleted.',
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
    expect(said('abc1234 feat(11.5): APR screens')).toBe(true)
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
    openExample()
    type('editor-title-en', 'Loading Example 2')
    tap('save-button')
    expect(isDisabled(screen.getByTestId('plan-discard'))).toBe(false)
    tap('plan-discard')
    tap('crumb-0')
    tap('tile-apr')
    expect(textOf('item-title-apr.loadingExample')).toBe('Loading Example')
    expect(said('Review and save')).toBe(true)
  })
})
