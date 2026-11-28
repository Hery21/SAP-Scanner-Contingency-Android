import type { Localized, ScreenSpec } from '../../spec/types'

// What the menu builder keeps and writes. A category is a tile of Home, and it holds screens and groups of screens, as a menu does. The state is the whole of what
// the builder made, and it is written to src/modules/generated/generatedMenus.ts: the screens of Pulp are written by hand and are not part of it.
export type ScreenNode = { readonly kind: 'screen'; readonly spec: ScreenSpec }
export type GroupNode = {
  readonly kind: 'group'
  readonly id: string
  readonly title: Localized
  readonly children: readonly BuilderNode[]
}
export type BuilderNode = ScreenNode | GroupNode
export type BuilderCategory = {
  readonly id: string
  readonly title: Localized
  readonly children: readonly BuilderNode[]
}
export type BuilderState = readonly BuilderCategory[]

export const GENERATED_FILE = 'src/modules/generated/generatedMenus.ts'

const SCREEN_ID = /^([a-z][A-Za-z0-9]*)\.([a-z][A-Za-z0-9]*)$/

// The id of a screen is <category>.<name>: the category is the folder and the name is the file.
export function splitScreenId(id: string): { category: string; name: string } | null {
  const found = SCREEN_ID.exec(id)
  return found === null ? null : { category: found[1] ?? '', name: found[2] ?? '' }
}

const upperFirst = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1)

// Where the file of a screen is, and the name that it exports. The name has the category in front of it, so that two categories can both have a loadingX.
export function screenFileOf(id: string): string {
  const parts = splitScreenId(id)
  return parts === null ? '' : 'src/modules/' + parts.category + '/' + parts.name + '.screen.ts'
}
export function screenConstOf(id: string): string {
  const parts = splitScreenId(id)
  return parts === null ? '' : parts.category + upperFirst(parts.name)
}
export const prdFileOf = (category: string): string =>
  'src/modules/' + category + '/prdExpectations.ts'
export const categoryTestFileOf = (category: string): string =>
  'src/modules/' + category + '/' + category + 'Screens.test.ts'
export const prdConstOf = (category: string): string =>
  'PRD_' + category.replace(/([A-Z])/g, '_$1').toUpperCase()

export function screensOfNodes(nodes: readonly BuilderNode[]): ScreenSpec[] {
  return nodes.flatMap((node) =>
    node.kind === 'screen' ? [node.spec] : screensOfNodes(node.children),
  )
}
export const screensOfCategory = (category: BuilderCategory): ScreenSpec[] =>
  screensOfNodes(category.children)
export const screensOf = (state: BuilderState): ScreenSpec[] => state.flatMap(screensOfCategory)

export function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false
  if (Array.isArray(a) !== Array.isArray(b)) return false
  const left = a as Record<string, unknown>
  const right = b as Record<string, unknown>
  const keys = Object.keys(left).filter((key) => left[key] !== undefined)
  const others = Object.keys(right).filter((key) => right[key] !== undefined)
  if (keys.length !== others.length) return false
  return keys.every((key) => deepEqual(left[key], right[key]))
}
