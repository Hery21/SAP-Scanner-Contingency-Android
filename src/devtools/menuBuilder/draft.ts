import type { Localized, MenuNode, ScreenSpec } from '../../spec/types'
import {
  splitScreenId,
  type BuilderCategory,
  type BuilderNode,
  type BuilderState,
  type GroupNode,
} from './model'

// A place in the draft: the ids from the category down. A group is named by its id, and a screen by its name (the end of its id: loadingExample for apr.loadingExample).
export type NodePath = readonly string[]

// What an edit gives back: the new draft, or why it could not be made. The draft that came in is never changed.
export type Edited =
  | { readonly ok: true; readonly state: BuilderState }
  | { readonly ok: false; readonly error: string }

const done = (state: BuilderState): Edited => ({ ok: true, state })
const failed = (error: string): Edited => ({ ok: false, error })
const show = (path: NodePath): string => path.join(' / ')

const nameOf = (node: BuilderNode): string =>
  node.kind === 'group' ? node.id : (splitScreenId(node.spec.id)?.name ?? node.spec.id)

// The draft that the builder starts from: what it wrote last time, as src/modules/generated/generatedMenus.ts holds it. A screen is found by its id in the list of
// screens. A file that was edited by hand so that the two do not agree is refused, with the place that is wrong.
export function readDraft(
  categories: readonly MenuNode[],
  screens: readonly ScreenSpec[],
): BuilderState {
  const nodesOf = (nodes: readonly MenuNode[], where: string): BuilderNode[] =>
    nodes.map((node): BuilderNode => {
      if (node.screen !== undefined) {
        const spec = screens.find((candidate) => candidate.id === node.screen)
        if (spec === undefined) {
          throw new Error(
            'The generated menu has ' +
              where +
              ' / ' +
              node.id +
              ' with the screen ' +
              node.screen +
              ', which is not in the generated screens.',
          )
        }
        return { kind: 'screen', spec }
      }
      if (node.children !== undefined) {
        return {
          kind: 'group',
          id: node.id,
          title: node.title,
          children: nodesOf(node.children, where + ' / ' + node.id),
        }
      }
      throw new Error(
        'The generated menu has ' + where + ' / ' + node.id + ' with no screen and no children.',
      )
    })
  return categories.map((category) => ({
    id: category.id,
    title: category.title,
    children: nodesOf(category.children ?? [], category.id),
  }))
}

// Changes the children of the category or the group that the path names.
function editContainer(
  state: BuilderState,
  path: NodePath,
  change: (children: readonly BuilderNode[]) => readonly BuilderNode[] | null,
): BuilderState | null {
  const [first, ...rest] = path
  const at = state.findIndex((category) => category.id === first)
  const category = state[at]
  if (category === undefined) return null
  const children = editChildren(category.children, rest, change)
  if (children === null) return null
  return state.map((item, index) => (index === at ? { ...item, children } : item))
}

function editChildren(
  children: readonly BuilderNode[],
  rest: NodePath,
  change: (children: readonly BuilderNode[]) => readonly BuilderNode[] | null,
): readonly BuilderNode[] | null {
  if (rest.length === 0) return change(children)
  const [head, ...tail] = rest
  const at = children.findIndex((node) => node.kind === 'group' && node.id === head)
  const group = children[at]
  if (group === undefined || group.kind !== 'group') return null
  const inner = editChildren(group.children, tail, change)
  if (inner === null) return null
  return children.map((node, index) => (index === at ? { ...group, children: inner } : node))
}

export const addCategory = (state: BuilderState, id: string, title: Localized): BuilderState => [
  ...state,
  { id, title, children: [] },
]

function editCategory(
  state: BuilderState,
  id: string,
  change: (category: BuilderCategory) => BuilderCategory | null,
): Edited {
  const at = state.findIndex((category) => category.id === id)
  const category = state[at]
  if (category === undefined) return failed('There is no category ' + id + '.')
  const changed = change(category)
  if (changed === null) return done(state.filter((_, index) => index !== at))
  return done(state.map((item, index) => (index === at ? changed : item)))
}
export const setCategoryTitle = (state: BuilderState, id: string, title: Localized): Edited =>
  editCategory(state, id, (category) => ({ ...category, title }))
export const removeCategory = (state: BuilderState, id: string): Edited =>
  editCategory(state, id, () => null)

function addNode(state: BuilderState, parent: NodePath, node: BuilderNode): Edited {
  const next = editContainer(state, parent, (children) => [...children, node])
  return next === null ? failed('There is no place ' + show(parent) + '.') : done(next)
}
export const addGroup = (
  state: BuilderState,
  parent: NodePath,
  id: string,
  title: Localized,
): Edited => addNode(state, parent, { kind: 'group', id, title, children: [] })
export const addScreen = (state: BuilderState, parent: NodePath, spec: ScreenSpec): Edited =>
  addNode(state, parent, { kind: 'screen', spec })

// Takes a group (with what is in it) or a screen out of the draft. A category is taken out with removeCategory.
export function removeNode(state: BuilderState, path: NodePath): Edited {
  const last = path[path.length - 1]
  if (path.length < 2 || last === undefined)
    return failed('A category is taken out with removeCategory.')
  const next = editContainer(state, path.slice(0, -1), (children) => {
    const at = children.findIndex((node) => nameOf(node) === last)
    return at < 0 ? null : children.filter((_, index) => index !== at)
  })
  return next === null ? failed('There is nothing at ' + show(path) + '.') : done(next)
}

// One place up (-1) or down (1) among the items next to it. The first item cannot go up and the last cannot go down: the draft stays as it is.
export function moveNode(state: BuilderState, path: NodePath, step: -1 | 1): Edited {
  const last = path[path.length - 1]
  if (path.length < 2 || last === undefined) return failed('Only a group or a screen is moved.')
  const next = editContainer(state, path.slice(0, -1), (children) => {
    const at = children.findIndex((node) => nameOf(node) === last)
    if (at < 0) return null
    const to = at + step
    const item = children[at]
    const other = children[to]
    if (item === undefined || other === undefined) return children
    return children.map((node, index) => (index === at ? other : index === to ? item : node))
  })
  return next === null ? failed('There is nothing at ' + show(path) + '.') : done(next)
}

export function setGroupTitle(state: BuilderState, path: NodePath, title: Localized): Edited {
  const last = path[path.length - 1]
  if (path.length < 2 || last === undefined)
    return failed('A group has a place of at least two names.')
  let found = false
  const next = editContainer(state, path.slice(0, -1), (children) =>
    children.map((node): BuilderNode => {
      if (node.kind !== 'group' || node.id !== last) return node
      found = true
      const changed: GroupNode = { ...node, title }
      return changed
    }),
  )
  return next === null || !found ? failed('There is no group at ' + show(path) + '.') : done(next)
}

// Changes one screen, wherever it is in the draft. Its id does not change: to give a screen another id, take it out and add it again.
export function updateScreen(
  state: BuilderState,
  screenId: string,
  change: (spec: ScreenSpec) => ScreenSpec,
): Edited {
  let found = false
  const visit = (nodes: readonly BuilderNode[]): readonly BuilderNode[] =>
    nodes.map((node): BuilderNode => {
      if (node.kind === 'group') return { ...node, children: visit(node.children) }
      if (node.spec.id !== screenId) return node
      found = true
      return { kind: 'screen', spec: { ...change(node.spec), id: node.spec.id } }
    })
  const next = state.map((category) => ({ ...category, children: visit(category.children) }))
  return found ? done(next) : failed('There is no screen ' + screenId + '.')
}
