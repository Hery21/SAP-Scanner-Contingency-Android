import type { BaseTile } from './guide'
import { aprLoadingExample, aprLoadingTwo, aprState } from './menuBuilder.fixtures'
import type { BuilderState } from './model'
import {
  breadcrumbs,
  countChanges,
  currentView,
  describePlace,
  formSubtitle,
  hasInspector,
  itemCards,
  parentSelection,
  tileAction,
  viewHint,
  viewKey,
  type View,
} from './navigate'
import type { Selection } from './treeRows'

const t = (en: string, id = en): { en: string; id: string } => ({ en, id })
const TILES: BaseTile[] = [
  { id: 'pulp', title: t('Pulp'), kind: 'handwritten' },
  { id: 'apr', title: t('APR'), kind: 'builder' },
  { id: 'apy', title: t('APY'), kind: 'soon' },
]
const category: Selection = { kind: 'category', id: 'apr' }
const folder: Selection = { kind: 'group', path: ['apr', 'more'] }
const example: Selection = { kind: 'screen', path: ['apr', 'loadingExample'] }
const two: Selection = { kind: 'screen', path: ['apr', 'more', 'loadingTwo'] }
const view = (
  selected: Selection | null,
  extra: { viewing?: string | null; review?: boolean; draft?: BuilderState } = {},
): View =>
  currentView({
    selected,
    viewing: extra.viewing ?? null,
    review: extra.review ?? false,
    draft: extra.draft ?? aprState,
  })

describe('currentView: where the developer is', () => {
  it('is Home when nothing is selected, and a tile, a folder or a form for what is selected', () => {
    expect(view(null)).toEqual({ kind: 'home' })
    expect(view(category)).toEqual({ kind: 'tile', id: 'apr' })
    expect(view(folder)).toEqual({ kind: 'folder', path: ['apr', 'more'] })
    expect(view(example)).toEqual({ kind: 'form', path: ['apr', 'loadingExample'] })
    expect(view(two)).toEqual({ kind: 'form', path: ['apr', 'more', 'loadingTwo'] })
  })

  it('is a tile that is written by hand when one is being looked at and nothing is selected', () => {
    expect(view(null, { viewing: 'pulp' })).toEqual({ kind: 'handwritten', id: 'pulp' })
    expect(view(category, { viewing: 'pulp' })).toEqual({ kind: 'tile', id: 'apr' })
  })

  it('is the review whenever it is asked for, whatever is selected', () => {
    expect(view(example, { review: true })).toEqual({ kind: 'review' })
    expect(view(null, { review: true, viewing: 'pulp' })).toEqual({ kind: 'review' })
  })

  it('is Home when what is selected is not in the draft any more', () => {
    expect(view({ kind: 'category', id: 'gone' })).toEqual({ kind: 'home' })
    expect(view({ kind: 'group', path: ['apr', 'gone'] })).toEqual({ kind: 'home' })
    expect(view({ kind: 'screen', path: ['apr', 'gone'] })).toEqual({ kind: 'home' })
    expect(view(category, { draft: [] })).toEqual({ kind: 'home' })
  })

  it('names each place with a text that no other place has', () => {
    const keys = [
      view(null),
      view(null, { viewing: 'pulp' }),
      view(category),
      view(folder),
      view(example),
      view(two),
      view(null, { review: true }),
    ].map(viewKey)
    expect(keys).toEqual([
      'home',
      'handwritten:pulp',
      'tile:apr',
      'folder:apr/more',
      'form:apr/loadingExample',
      'form:apr/more/loadingTwo',
      'review',
    ])
    expect(new Set(keys).size).toBe(keys.length)
  })
})

describe('breadcrumbs: the way from Home', () => {
  const labels = (v: View, lang: 'en' | 'id' = 'en', draft: BuilderState = aprState): string[] =>
    breadcrumbs(v, draft, TILES, lang).map((crumb) => crumb.label)

  it('is only Home on Home', () => {
    expect(breadcrumbs({ kind: 'home' }, aprState, TILES, 'en')).toEqual([
      { label: 'Home', target: { kind: 'home' } },
    ])
  })

  it('names the tile, the folders and the submenu on the way', () => {
    expect(labels({ kind: 'tile', id: 'apr' })).toEqual(['Home', 'APR'])
    expect(labels({ kind: 'folder', path: ['apr', 'more'] })).toEqual(['Home', 'APR', 'More'])
    expect(labels({ kind: 'form', path: ['apr', 'loadingExample'] })).toEqual([
      'Home',
      'APR',
      'Loading Example',
    ])
    expect(labels({ kind: 'form', path: ['apr', 'more', 'loadingTwo'] })).toEqual([
      'Home',
      'APR',
      'More',
      'Loading Two',
    ])
  })

  it('writes the names in the language that is chosen', () => {
    expect(labels({ kind: 'form', path: ['apr', 'more', 'loadingTwo'] }, 'id')).toEqual([
      'Home',
      'APR',
      'Lainnya',
      'Muat Dua',
    ])
  })

  it('sends each crumb to its own place: Home, the tile, the folder, and the submenu itself', () => {
    const crumbs = breadcrumbs(
      { kind: 'form', path: ['apr', 'more', 'loadingTwo'] },
      aprState,
      TILES,
      'en',
    )
    expect(crumbs.map((crumb) => crumb.target)).toEqual([
      { kind: 'home' },
      { kind: 'select', selection: { kind: 'category', id: 'apr' } },
      { kind: 'select', selection: { kind: 'group', path: ['apr', 'more'] } },
      { kind: 'select', selection: { kind: 'screen', path: ['apr', 'more', 'loadingTwo'] } },
    ])
  })

  it('names a tile that is written by hand from the tiles of Home, and the review', () => {
    expect(labels({ kind: 'handwritten', id: 'pulp' })).toEqual(['Home', 'Pulp'])
    expect(
      breadcrumbs({ kind: 'handwritten', id: 'pulp' }, aprState, TILES, 'en')[1]?.target,
    ).toEqual({ kind: 'view', id: 'pulp' })
    expect(labels({ kind: 'handwritten', id: 'nope' })).toEqual(['Home', 'nope'])
    expect(labels({ kind: 'review' })).toEqual(['Home', 'Review and save'])
  })

  it('uses the code name when a title is not in the draft', () => {
    expect(labels({ kind: 'tile', id: 'gone' }, 'en', [])).toEqual(['Home', 'gone'])
  })
})

describe('parentSelection: one step up', () => {
  it('goes from a tile to Home, from a submenu or a folder to the tile, and from a deeper one to its folder', () => {
    expect(parentSelection(category)).toBeNull()
    expect(parentSelection(example)).toEqual(category)
    expect(parentSelection(folder)).toEqual(category)
    expect(parentSelection(two)).toEqual(folder)
    expect(parentSelection({ kind: 'group', path: ['apr', 'more', 'inner'] })).toEqual(folder)
  })
})

describe('itemCards: what is in a tile or a folder', () => {
  it('has a card for each entry, in the order of the menu, with what it is and how big it is', () => {
    const cards = itemCards(aprState, ['apr'])
    expect(cards.map((card) => [card.key, card.kind, card.subtitle])).toEqual([
      ['apr.loadingExample', 'form', '9 fields · loading type 4'],
      ['more', 'folder', '1 item'],
    ])
    expect(cards.map((card) => card.selection)).toEqual([example, folder])
    expect(cards.map((card) => [card.first, card.last])).toEqual([
      [true, false],
      [false, true],
    ])
  })

  it('lists what is in a folder, with the selection of each entry', () => {
    const cards = itemCards(aprState, ['apr', 'more'])
    expect(cards.map((card) => card.key)).toEqual(['apr.loadingTwo'])
    expect(cards[0]?.selection).toEqual(two)
    expect(cards[0]?.first && cards[0]?.last).toBe(true)
  })

  it('says that a folder has nothing inside, a field in the singular, and gives nothing for a place that is not there', () => {
    const empty: BuilderState = [
      {
        id: 'apr',
        title: t('APR'),
        children: [
          { kind: 'group', id: 'g', title: t('G'), children: [] },
          { kind: 'screen', spec: { ...aprLoadingTwo, fields: aprLoadingTwo.fields.slice(0, 1) } },
        ],
      },
    ]
    expect(itemCards(empty, ['apr']).map((card) => card.subtitle)).toEqual([
      'Nothing inside yet',
      '1 field · loading type 5',
    ])
    expect(itemCards(aprState, ['nope'])).toEqual([])
    expect(itemCards([], ['apr'])).toEqual([])
    expect(formSubtitle(aprLoadingExample)).toBe('9 fields · loading type 4')
  })
})

describe('viewHint: one sentence for each place', () => {
  it('says what the place is and what can be done in it', () => {
    expect(viewHint({ kind: 'home' }, null)).toContain(
      'Tap a tile to open it, or the dotted tile to add a new one',
    )
    expect(viewHint({ kind: 'tile', id: 'apr' }, null)).toContain(
      'Tap a submenu to open its form, or the dotted tile to add a submenu',
    )
    expect(viewHint({ kind: 'folder', path: ['apr', 'more'] }, null)).toContain(
      'This folder opens another list',
    )
    expect(viewHint({ kind: 'form', path: ['apr', 'x'] }, null)).toContain(
      'Tap a field to change it, or the dotted box to add a field',
    )
    expect(viewHint({ kind: 'handwritten', id: 'pulp' }, null)).toContain('written by hand')
    expect(viewHint({ kind: 'review' }, null)).toContain('Check tries it and changes nothing')
  })

  it('says what is being added, instead, while something is being added', () => {
    const home: View = { kind: 'home' }
    expect(viewHint(home, 'tile')).toContain('Name the new tile')
    expect(viewHint(home, 'screen')).toContain('opens a form')
    expect(viewHint(home, 'group')).toContain('opens another list of submenus')
    expect(viewHint(home, 'field')).toContain('ready-made field')
  })

  it('has a different sentence for each place', () => {
    const places: View[] = [
      { kind: 'home' },
      { kind: 'handwritten', id: 'p' },
      { kind: 'tile', id: 'a' },
      { kind: 'folder', path: ['a', 'b'] },
      { kind: 'form', path: ['a', 'b'] },
      { kind: 'review' },
    ]
    expect(new Set(places.map((place) => viewHint(place, null))).size).toBe(places.length)
  })
})

describe('what a place has', () => {
  it('has settings to change for a tile, a folder and a form, and for no other place', () => {
    expect(
      [
        { kind: 'tile', id: 'a' },
        { kind: 'folder', path: ['a', 'b'] },
        { kind: 'form', path: ['a', 'b'] },
      ].map((place) => hasInspector(place as View)),
    ).toEqual([true, true, true])
    expect(
      [{ kind: 'home' }, { kind: 'handwritten', id: 'a' }, { kind: 'review' }].map((place) =>
        hasInspector(place as View),
      ),
    ).toEqual([false, false, false])
  })

  it('opens a tile that was built, looks at one that is written by hand, and builds one that says "not available yet"', () => {
    expect(TILES.map(tileAction)).toEqual(['view', 'open', 'build'])
  })
})

describe('countChanges', () => {
  const same = aprState
  it('is nothing when nothing changed', () => {
    expect(countChanges(same, same)).toBe(0)
    expect(countChanges([], [])).toBe(0)
  })

  it('counts a tile, a folder and a submenu that are new, and the same ones when they are gone', () => {
    expect(countChanges([], aprState)).toBe(4)
    expect(countChanges(aprState, [])).toBe(4)
    const extra: BuilderState = [
      {
        id: 'apr',
        title: t('APR'),
        children: [
          ...(aprState[0]?.children ?? []),
          { kind: 'screen', spec: { ...aprLoadingTwo, id: 'apr.third' } },
        ],
      },
    ]
    expect(countChanges(aprState, extra)).toBe(1)
  })

  it('counts a name that was changed and a submenu that was changed, one each', () => {
    const renamed: BuilderState = [
      { ...(aprState[0] ?? { id: 'apr', children: [] }), title: t('Receiving') },
    ]
    expect(countChanges(aprState, renamed)).toBe(1)
    const changed: BuilderState = [
      {
        id: 'apr',
        title: t('APR'),
        children: [
          { kind: 'screen', spec: { ...aprLoadingExample, title: t('Other') } },
          ...(aprState[0]?.children.slice(1) ?? []),
        ],
      },
    ]
    expect(countChanges(aprState, changed)).toBe(1)
  })
})

describe('describePlace', () => {
  it('says where a problem is, in the words of the page', () => {
    expect(describePlace('category apr')).toBe('Tile apr')
    expect(describePlace('category apr / group more')).toBe('Tile apr › folder more')
    expect(describePlace('category apr / group more / group inner')).toBe(
      'Tile apr › folder more › folder inner',
    )
    expect(describePlace('screen apr.loadingTwo')).toBe('Submenu apr.loadingTwo')
    expect(describePlace('screen apr.loadingTwo / field ticketNo')).toBe(
      'Submenu apr.loadingTwo › field ticketNo',
    )
    expect(describePlace('something else')).toBe('something else')
  })
})
