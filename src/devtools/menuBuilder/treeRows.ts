import type { Condition, Option, ScreenSpec } from '../../spec/types'
import type { NodePath } from './draft'
import {
  deepEqual,
  splitScreenId,
  type BuilderCategory,
  type BuilderNode,
  type BuilderState,
  type GroupNode,
} from './model'

// Where the developer is in the draft. A category is named by its id, a group by the ids from its category down, and a screen by those ids and its own name (the end of its id).
export type Selection =
  | { readonly kind: 'category'; readonly id: string }
  | { readonly kind: 'group'; readonly path: NodePath }
  | { readonly kind: 'screen'; readonly path: NodePath }

export type TreeRow = {
  readonly key: string
  readonly depth: number
  readonly kind: Selection['kind']
  // The English title and, under it, the id that the files and the menu use.
  readonly title: string
  readonly detail: string
  readonly selection: Selection
}

const nameOf = (spec: ScreenSpec): string => splitScreenId(spec.id)?.name ?? spec.id

export function treeRows(draft: BuilderState): TreeRow[] {
  const rows: TreeRow[] = []
  const visit = (nodes: readonly BuilderNode[], path: NodePath, depth: number) => {
    for (const node of nodes) {
      if (node.kind === 'group') {
        const next = [...path, node.id]
        rows.push({
          key: 'group:' + next.join('/'),
          depth,
          kind: 'group',
          title: node.title.en,
          detail: node.id,
          selection: { kind: 'group', path: next },
        })
        visit(node.children, next, depth + 1)
      } else {
        const next = [...path, nameOf(node.spec)]
        rows.push({
          key: 'screen:' + next.join('/'),
          depth,
          kind: 'screen',
          title: node.spec.title.en,
          detail: node.spec.id,
          selection: { kind: 'screen', path: next },
        })
      }
    }
  }
  for (const category of draft) {
    rows.push({
      key: 'category:' + category.id,
      depth: 0,
      kind: 'category',
      title: category.title.en,
      detail: category.id,
      selection: { kind: 'category', id: category.id },
    })
    visit(category.children, [category.id], 1)
  }
  return rows
}

export function sameSelection(a: Selection | null, b: Selection | null): boolean {
  if (a === null || b === null) return a === b
  if (a.kind !== b.kind) return false
  if (a.kind === 'category' && b.kind === 'category') return a.id === b.id
  if (a.kind !== 'category' && b.kind !== 'category')
    return a.path.length === b.path.length && a.path.every((part, at) => part === b.path[at])
  return false
}

export const pathOf = (selection: Selection): NodePath =>
  selection.kind === 'category' ? [selection.id] : selection.path
export const screenIdOf = (path: NodePath): string =>
  (path[0] ?? '') + '.' + (path[path.length - 1] ?? '')

// The place that an "add" goes into for what is selected: a category or a group is that place, and a screen is next to its brothers (its parent).
export function containerPath(selection: Selection | null): NodePath | null {
  if (selection === null) return null
  if (selection.kind === 'category') return [selection.id]
  if (selection.kind === 'group') return selection.path
  return selection.path.slice(0, -1)
}

export const findCategory = (draft: BuilderState, id: string): BuilderCategory | null =>
  draft.find((category) => category.id === id) ?? null

function childrenAt(draft: BuilderState, path: NodePath): readonly BuilderNode[] | null {
  const [first, ...rest] = path
  let children: readonly BuilderNode[] | undefined = findCategory(draft, first ?? '')?.children
  for (const head of rest) {
    const group: BuilderNode | undefined = children?.find(
      (node) => node.kind === 'group' && node.id === head,
    )
    children = group !== undefined && group.kind === 'group' ? group.children : undefined
  }
  return children ?? null
}

export const findGroup = (draft: BuilderState, path: NodePath): GroupNode | null => {
  const parent = childrenAt(draft, path.slice(0, -1))
  const found = parent?.find((node) => node.kind === 'group' && node.id === path[path.length - 1])
  return found !== undefined && found.kind === 'group' ? found : null
}

export function findScreen(draft: BuilderState, path: NodePath): ScreenSpec | null {
  const parent = childrenAt(draft, path.slice(0, -1))
  const name = path[path.length - 1]
  const found = parent?.find((node) => node.kind === 'screen' && nameOf(node.spec) === name)
  return found !== undefined && found.kind === 'screen' ? found.spec : null
}

// The names that are taken inside a place: the ids of its groups and the names of its screens.
export function namesAt(draft: BuilderState, path: NodePath): string[] {
  return (childrenAt(draft, path) ?? []).map((node) =>
    node.kind === 'group' ? node.id : nameOf(node.spec),
  )
}

export const PULP_ACCESS: readonly Condition[] = [
  { user: 'whCode', equals: 'A01' },
  { user: 'loading', equals: 'X' },
]
export type AccessMode = 'everyone' | 'pulp' | 'custom'
export function accessOf(spec: ScreenSpec): AccessMode {
  if (spec.visibleWhen === undefined || spec.visibleWhen.length === 0) return 'everyone'
  return deepEqual(spec.visibleWhen, PULP_ACCESS) ? 'pulp' : 'custom'
}

// "A|Morning|Pagi; B|Night" gives the choices of a dropdown: a value, a label in English and a label in Indonesian (the English one is used again when there is none).
// A ; or a line break goes between choices, and a | between the parts. The value is used as it is, so it has no space around it.
export type ParsedOptions =
  { readonly ok: true; readonly options: Option[] } | { readonly ok: false; readonly error: string }
export function parseOptions(text: string): ParsedOptions {
  const pieces = text
    .split(/[;\n]/)
    .map((piece) => piece.trim())
    .filter((piece) => piece !== '')
  if (pieces.length === 0)
    return { ok: false, error: 'Give at least one choice, like A|Morning|Pagi.' }
  const options: Option[] = []
  for (const piece of pieces) {
    const [value = '', en = '', id = ''] = piece.split('|').map((part) => part.trim())
    if (value === '') return { ok: false, error: 'A choice has no value: ' + piece }
    if (en === '')
      return {
        ok: false,
        error:
          'The choice ' +
          value +
          ' has no English label. Write it as ' +
          value +
          '|English|Indonesian.',
      }
    if (options.some((option) => option.value === value))
      return { ok: false, error: 'Two choices have the value ' + value + '.' }
    options.push({ value, label: { en, id: id === '' ? en : id } })
  }
  return { ok: true, options }
}
