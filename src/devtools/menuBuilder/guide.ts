import type { FieldDef, Localized, Section } from '../../spec/types'
import type { NodePath } from './draft'
import { deepEqual, screensOf, type BuilderNode, type BuilderState } from './model'
import { findCategory, findGroup, type Selection, type TreeRow } from './treeRows'
import type { Problem } from './validate'

// The words and the small decisions behind the guided page of the menu builder, kept apart from the screen so that they can be tested: a code name made from a title, the
// tiles of Home, what each step says about itself, what a field is in plain words, and where a problem is.

// A code name from a title: "Loading Example" gives loadingExample, "APR SMG" gives aprSmg. It starts with a letter, as the ids of the builder must.
export function idFromTitle(title: string): string {
  const words = title.split(/[^A-Za-z0-9]+/).filter((word) => word !== '')
  const joined = words
    .map((word, at) => {
      const lower = word.toLowerCase()
      return at === 0 ? lower : lower.charAt(0).toUpperCase() + lower.slice(1)
    })
    .join('')
  return joined.replace(/^[0-9]+/, '')
}

// A tile of the Home page, as the app has it before the draft: written by hand (Pulp), "not available yet", or made by the builder (it is on the disk already).
export type BaseTile = {
  readonly id: string
  readonly title: Localized
  readonly kind: 'handwritten' | 'soon' | 'builder'
}

// The tiles of Home with the draft in them: a category of the draft takes the place of the tile with its id, a new category comes at the end, and a tile that the builder made
// and the draft took out is gone (the app puts the "not available yet" tile back when the plan is applied, and the page cannot tell which one it was).
export function homeTiles(base: readonly BaseTile[], draft: BuilderState): BaseTile[] {
  const made = new Map(draft.map((category) => [category.id, category]))
  const tiles: BaseTile[] = []
  for (const tile of base) {
    if (tile.kind === 'handwritten') {
      tiles.push(tile)
      continue
    }
    const category = made.get(tile.id)
    if (category !== undefined)
      tiles.push({ id: category.id, title: category.title, kind: 'builder' })
    else if (tile.kind === 'soon') tiles.push(tile)
  }
  for (const category of draft) {
    if (!base.some((tile) => tile.id === category.id))
      tiles.push({ id: category.id, title: category.title, kind: 'builder' })
  }
  return tiles
}

// What is directly inside a tile (a path of one name) or a submenu (a longer path), in the order of the menu.
export function childrenOf(draft: BuilderState, path: NodePath): readonly BuilderNode[] {
  if (path.length === 1) return findCategory(draft, path[0] ?? '')?.children ?? []
  return findGroup(draft, path)?.children ?? []
}

// A text that names what is selected, to give a form another key when something else is selected (a form that starts again from nothing).
export const selectionKey = (selection: Selection | null): string =>
  selection === null
    ? '-'
    : selection.kind +
      ':' +
      (selection.kind === 'category' ? selection.id : selection.path.join('/'))

export type StepId = 1 | 2 | 3 | 4
export const STEP_IDS: readonly StepId[] = [1, 2, 3, 4]
export const STEP_LABELS: Record<StepId, string> = {
  1: 'Tiles and submenus',
  2: 'Screens',
  3: 'Fields',
  4: 'Review and apply',
}
export type StepState = { readonly state: 'empty' | 'ok' | 'problems'; readonly note: string }

const plural = (count: number, word: string): string =>
  String(count) + ' ' + word + (count === 1 ? '' : 's')
const isFieldProblem = (problem: Problem): boolean => problem.where.includes(' / field ')
const isScreenProblem = (problem: Problem): boolean =>
  problem.where.startsWith('screen ') && !isFieldProblem(problem)
const isMenuProblem = (problem: Problem): boolean => problem.where.startsWith('category ')

// What each step of the page says about itself: nothing in it yet, fine, or this many errors to put right (a warning is not an error).
export function stepStatuses(input: {
  readonly draft: BuilderState
  readonly problems: readonly Problem[]
  readonly changed: boolean
}): Record<StepId, StepState> {
  const errors = input.problems.filter((problem) => problem.level === 'error')
  const screens = screensOf(input.draft)
  const fields = screens.reduce((total, spec) => total + spec.fields.length, 0)
  const status = (empty: boolean, emptyNote: string, okNote: string, count: number): StepState =>
    count > 0
      ? { state: 'problems', note: plural(count, 'error') + ' to fix' }
      : empty
        ? { state: 'empty', note: emptyNote }
        : { state: 'ok', note: okNote }
  return {
    1: status(
      input.draft.length === 0,
      'No tile yet',
      plural(input.draft.length, 'tile'),
      errors.filter(isMenuProblem).length,
    ),
    2: status(
      screens.length === 0,
      'No screen yet',
      plural(screens.length, 'screen'),
      errors.filter(isScreenProblem).length,
    ),
    3: status(
      screens.length === 0,
      'Needs a screen',
      plural(fields, 'field'),
      errors.filter(isFieldProblem).length,
    ),
    4:
      errors.length > 0
        ? { state: 'problems', note: plural(errors.length, 'error') + ' to fix' }
        : input.changed
          ? { state: 'ok', note: 'Ready to apply' }
          : { state: 'empty', note: 'Nothing to apply' },
  }
}

export const CARD_NAMES: Record<Section, string> = {
  warehouse: 'Warehouse card',
  transaction: 'Transaction card',
  storage: 'Storage card',
}
export const cardOf = (field: FieldDef): string => CARD_NAMES[field.section ?? 'transaction']

// What a field is, in words: its kind, where its choices come from, what it starts as, and whether the server checks it.
export function describeField(field: FieldDef): string {
  const parts: string[] = []
  if (field.kind === 'text') {
    parts.push(field.keyboard === 'numeric' ? 'Text box, numbers only' : 'Text box')
  } else if (field.options.from === 'user') {
    parts.push('Dropdown, filled from the signed-in user (' + field.options.key + ')')
  } else if (field.options.from === 'master') {
    parts.push('Dropdown, list from the server (' + field.options.table + ')')
  } else {
    parts.push('Dropdown with ' + plural(field.options.options.length, 'choice'))
  }
  if (field.default !== undefined) parts.push('starts as ' + field.default)
  if (field.lookup !== undefined) parts.push('checked with the server (' + field.lookup.check + ')')
  return parts.join(', ')
}

const KIND_WORDS: Record<TreeRow['kind'], string> = {
  category: 'Tile',
  group: 'Submenu',
  screen: 'Screen',
}
export const kindWord = (kind: TreeRow['kind']): string => KIND_WORDS[kind]

// "screen apr.loadingExample / field shift" as a person would say it.
export function plainPlace(where: string): string {
  return where
    .replace(/^category /, 'Tile ')
    .replace(/ \/ group /, ' › submenu ')
    .replace(/^screen /, 'Screen ')
    .replace(/ \/ field /, ' › field ')
}

// Where a problem is, so that the page can take the developer there: the row to select and the step that shows it.
export type Place = { readonly selection: Selection; readonly step: StepId }
export function locateProblem(where: string, rows: readonly TreeRow[]): Place | null {
  const screen = /^screen (\S+?)(?: \/ field (\S+))?$/.exec(where)
  if (screen !== null) {
    const row = rows.find(
      (candidate) => candidate.kind === 'screen' && candidate.detail === screen[1],
    )
    return row === undefined
      ? null
      : { selection: row.selection, step: screen[2] === undefined ? 2 : 3 }
  }
  const group = /^category (\S+) \/ group (\S+)/.exec(where)
  if (group !== null) {
    const row = rows.find(
      (candidate) =>
        candidate.kind === 'group' &&
        candidate.selection.kind === 'group' &&
        candidate.selection.path[0] === group[1] &&
        candidate.detail === group[2],
    )
    return row === undefined ? null : { selection: row.selection, step: 1 }
  }
  const category = /^category (\S+)/.exec(where)
  if (category !== null) {
    const row = rows.find(
      (candidate) => candidate.kind === 'category' && candidate.detail === category[1],
    )
    return row === undefined ? null : { selection: row.selection, step: 1 }
  }
  return null
}

// A title for the unit that fits what changed, in the characters that the plan accepts.
export function suggestTitle(base: BuilderState, draft: BuilderState): string {
  const clean = (text: string): string =>
    text
      .replace(/[^A-Za-z0-9 .,:/()+-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  const added = draft
    .filter((category) => !base.some((old) => old.id === category.id))
    .map((category) => clean(category.title.en))
    .filter((name) => name !== '')
  if (added.length > 0)
    return 'Add ' + added.join(' and ') + (added.length === 1 ? ' menu' : ' menus')
  const before = screensOf(base)
  const after = screensOf(draft)
  const created = after.filter((spec) => !before.some((old) => old.id === spec.id)).length
  const removed = before.filter((old) => !after.some((spec) => spec.id === old.id)).length
  if (created > 0 && removed === 0) return 'Add ' + plural(created, 'menu screen')
  if (removed > 0 && created === 0) return 'Remove ' + plural(removed, 'menu screen')
  if (
    after.some(
      (spec) =>
        !deepEqual(
          before.find((old) => old.id === spec.id),
          spec,
        ),
    )
  )
    return 'Change menu screens'
  return 'Change the menu'
}

// Which loading types are taken, and by whom, for the screen that is being edited (its own type is not "taken").
export type TakenType = { readonly type: number; readonly by: string }
export function takenLoadingTypes(
  draft: BuilderState,
  handwritten: readonly number[],
  exceptId: string,
): TakenType[] {
  const taken: TakenType[] = handwritten.map((type) => ({ type, by: 'a screen written by hand' }))
  for (const spec of screensOf(draft))
    if (spec.id !== exceptId) taken.push({ type: spec.post.loadingType, by: spec.id })
  return taken.sort((a, b) => a.type - b.type)
}
