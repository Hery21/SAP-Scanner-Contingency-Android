import type { Localized, ScreenSpec } from '../../spec/types'
import type { Language } from './builderReducer'
import type { NodePath } from './draft'
import { childrenOf, type BaseTile } from './guide'
import { splitScreenId, type BuilderState } from './model'
import { findCategory, findGroup, findScreen, type Selection } from './treeRows'

// Where the developer is looking in the menu that is being built, in the words of the page: Home, a tile, a submenu, a folder, the form of a submenu. The page does not keep a
// place of its own for what the builder made: the place is what is selected in the draft (nothing is Home, a category is a tile, a group is a folder, a screen is a form). Two
// places are not in the draft: a tile that is written by hand (it can only be looked at), and the review before saving.
export type View =
  | { readonly kind: 'home' }
  | { readonly kind: 'handwritten'; readonly id: string }
  | { readonly kind: 'tile'; readonly id: string }
  | { readonly kind: 'folder'; readonly path: NodePath }
  | { readonly kind: 'form'; readonly path: NodePath }
  | { readonly kind: 'review' }

// Where a press on a crumb, a card or a button goes.
export type Target =
  | { readonly kind: 'home' }
  | { readonly kind: 'view'; readonly id: string }
  | { readonly kind: 'select'; readonly selection: Selection }
  | { readonly kind: 'review' }

export function currentView(input: {
  readonly selected: Selection | null
  readonly viewing: string | null
  readonly review: boolean
  readonly draft: BuilderState
}): View {
  if (input.review) return { kind: 'review' }
  const selected = input.selected
  if (selected !== null) {
    if (selected.kind === 'category')
      return findCategory(input.draft, selected.id) === null
        ? { kind: 'home' }
        : { kind: 'tile', id: selected.id }
    if (selected.kind === 'group')
      return findGroup(input.draft, selected.path) === null
        ? { kind: 'home' }
        : { kind: 'folder', path: selected.path }
    return findScreen(input.draft, selected.path) === null
      ? { kind: 'home' }
      : { kind: 'form', path: selected.path }
  }
  return input.viewing === null ? { kind: 'home' } : { kind: 'handwritten', id: input.viewing }
}

// A text that is different for each place, so that what is kept for one place (a form that is open, a field that is picked) is not kept for another.
export function viewKey(view: View): string {
  switch (view.kind) {
    case 'home':
      return 'home'
    case 'review':
      return 'review'
    case 'handwritten':
      return 'handwritten:' + view.id
    case 'tile':
      return 'tile:' + view.id
    case 'folder':
      return 'folder:' + view.path.join('/')
    case 'form':
      return 'form:' + view.path.join('/')
  }
}

export type Crumb = { readonly label: string; readonly target: Target }

// The way from Home to where the developer is. The last one is where the developer is.
export function breadcrumbs(
  view: View,
  draft: BuilderState,
  tiles: readonly BaseTile[],
  lang: Language,
): Crumb[] {
  const home: Crumb = { label: 'Home', target: { kind: 'home' } }
  if (view.kind === 'home') return [home]
  if (view.kind === 'review')
    return [home, { label: 'Review and save', target: { kind: 'review' } }]
  if (view.kind === 'handwritten')
    return [
      home,
      {
        label: tiles.find((tile) => tile.id === view.id)?.title[lang] ?? view.id,
        target: { kind: 'view', id: view.id },
      },
    ]
  const path: NodePath = view.kind === 'tile' ? [view.id] : view.path
  const crumbs: Crumb[] = [home]
  for (let at = 0; at < path.length; at++) {
    const prefix = path.slice(0, at + 1)
    const isForm = view.kind === 'form' && at === path.length - 1
    const title =
      at === 0
        ? findCategory(draft, prefix[0] ?? '')?.title
        : isForm
          ? findScreen(draft, prefix)?.title
          : findGroup(draft, prefix)?.title
    const selection: Selection =
      at === 0
        ? { kind: 'category', id: prefix[0] ?? '' }
        : isForm
          ? { kind: 'screen', path: prefix }
          : { kind: 'group', path: prefix }
    crumbs.push({ label: title?.[lang] ?? prefix[at] ?? '', target: { kind: 'select', selection } })
  }
  return crumbs
}

// What is one step up from a tile, a folder or a submenu: Home for a tile, the tile or the folder that holds it for the others.
export function parentSelection(selection: Selection): Selection | null {
  if (selection.kind === 'category') return null
  if (selection.path.length <= 2) return { kind: 'category', id: selection.path[0] ?? '' }
  return { kind: 'group', path: selection.path.slice(0, -1) }
}

const plural = (count: number, word: string): string =>
  String(count) + ' ' + word + (count === 1 ? '' : 's')

export const formSubtitle = (spec: ScreenSpec): string =>
  plural(spec.fields.length, 'field') + ' · loading type ' + String(spec.post.loadingType)

// An entry of a tile or of a folder, as a card: a submenu that opens a form, or a folder that opens another list.
export type ItemCard = {
  readonly key: string
  readonly kind: 'form' | 'folder'
  readonly title: Localized
  readonly subtitle: string
  readonly selection: Selection
  readonly first: boolean
  readonly last: boolean
}
export function itemCards(draft: BuilderState, container: NodePath): ItemCard[] {
  const nodes = childrenOf(draft, container)
  return nodes.map((node, at): ItemCard => {
    const first = at === 0
    const last = at === nodes.length - 1
    if (node.kind === 'group') {
      return {
        key: node.id,
        kind: 'folder',
        title: node.title,
        subtitle:
          node.children.length === 0 ? 'Nothing inside yet' : plural(node.children.length, 'item'),
        selection: { kind: 'group', path: [...container, node.id] },
        first,
        last,
      }
    }
    const name = splitScreenId(node.spec.id)?.name ?? node.spec.id
    return {
      key: node.spec.id,
      kind: 'form',
      title: node.spec.title,
      subtitle: formSubtitle(node.spec),
      selection: { kind: 'screen', path: [...container, name] },
      first,
      last,
    }
  })
}

export type AddingKind = 'tile' | 'screen' | 'group' | 'field'

// One sentence that says what the place is and what can be done in it. The page shows it under the way from Home, so that nobody has to guess.
export function viewHint(view: View, adding: AddingKind | null): string {
  if (adding === 'tile')
    return 'Name the new tile and pick an icon for it. It will be added to the Home page.'
  if (adding === 'screen')
    return 'Name the new submenu. It opens a form, and you add the fields of the form next.'
  if (adding === 'group')
    return 'A folder is an entry that opens another list of submenus, instead of a form.'
  if (adding === 'field') return 'Pick a ready-made field, or make a field that only this form has.'
  switch (view.kind) {
    case 'home':
      return 'These are the tiles of the Home page of the app. Tap a tile to open it, or the dotted tile to add a new one.'
    case 'handwritten':
      return 'This tile is written by hand in the code, so it cannot be changed here. You can see what is in it.'
    case 'tile':
      return 'This is what opens when an operator taps the tile. Tap a submenu to open its form, or the dotted tile to add a submenu.'
    case 'folder':
      return 'This folder opens another list. Tap an entry to open it, or the dotted tile to add one.'
    case 'form':
      return 'This is the form that an operator fills in. Tap a field to change it, or the dotted box to add a field.'
    case 'review':
      return 'Check what will change. Check tries it and changes nothing, and Apply saves it.'
  }
}

// Whether the place has settings to change next to what is drawn (a tile, a folder and a form do).
export const hasInspector = (view: View): boolean =>
  view.kind === 'tile' || view.kind === 'folder' || view.kind === 'form'

// What a press on a tile does: open one that the builder made, look at one that is written by hand, or build the one that says "not available yet".
export type TileAction = 'open' | 'view' | 'build'
export const tileAction = (tile: BaseTile): TileAction =>
  tile.kind === 'builder' ? 'open' : tile.kind === 'handwritten' ? 'view' : 'build'

// How many things differ between what is saved and the draft: a tile, a folder or a submenu that is new, gone or changed.
function indexOf(state: BuilderState): Map<string, string> {
  const index = new Map<string, string>()
  const visit = (nodes: BuilderState[number]['children'], path: NodePath) => {
    for (const node of nodes) {
      if (node.kind === 'group') {
        index.set('folder:' + [...path, node.id].join('/'), JSON.stringify(node.title))
        visit(node.children, [...path, node.id])
      } else index.set('submenu:' + node.spec.id, JSON.stringify(node.spec))
    }
  }
  for (const category of state) {
    index.set('tile:' + category.id, JSON.stringify(category.title))
    visit(category.children, [category.id])
  }
  return index
}
export function countChanges(base: BuilderState, draft: BuilderState): number {
  const before = indexOf(base)
  const after = indexOf(draft)
  let count = 0
  for (const [key, value] of after) if (before.get(key) !== value) count += 1
  for (const key of before.keys()) if (!after.has(key)) count += 1
  return count
}

// "screen apr.x / field y" as a person would say it, with the words of the page.
export function describePlace(where: string): string {
  return where
    .replace(/^category (\S+)/, 'Tile $1')
    .replace(/ \/ group (\S+)/g, ' › folder $1')
    .replace(/^screen (\S+)/, 'Submenu $1')
    .replace(/ \/ field /, ' › field ')
}
